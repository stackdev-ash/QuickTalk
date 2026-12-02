import { create } from "zustand";
import { getsocket } from "../services/chatservice";
import axiosinstance from '../services/urlservice'

export const userchatstore = create((set, get) => ({
  conversation: [],
  currentconversation: null,
  messages: [],
  loading: false,
  error: null,
  onlineusers: new Map(),
  typingusers: new Map(),

  //socket eventlistener setup
  initSocketlistener: () => {
    const socket = getsocket();
    if (!socket) { // Fixed: changed condition logic
      return;
    }

    //remove existing listeners to prevent duplicate handlers
    socket.off('receive_message');
    socket.off('user_typing');
    socket.off('user_status');
    socket.off('message_send');
    socket.off('message_error');
    socket.off('message_deleted');

    //for incoming message
    socket.on("receive_message", (message) => {
      set(state => {
        const exists = state.messages.some(msg => msg._id === message._id);
        if (exists) return {};
        return { messages: [...state.messages, message] };
      });
    });


    //confirm message delivery
    socket.on('message_send', (message) => {
      set((state) => ({
        messages: state.messages.map(msg =>
          msg._id === message._id ? { ...msg } : msg
        )
      }))
    });

    //update message status
    socket.on('message_status_update', ({ messageId, messagestatus }) => {
      set((state) => ({
        messages: state.messages.map((msg) =>
          msg._id === messageId ? { ...msg, messagestatus } : msg
        )
      }))
    })

    //reaction update
    socket.on('reaction_update', ({ messageId, reaction }) => { // Fixed: arrow function syntax
      set((state) => ({
        messages: state.messages.map((msg) => // Fixed: changed 'message' to 'messages'
          msg._id === messageId ? { ...msg, reaction } : msg)
      }))
    })

    //handle delete msg from local state
    socket.on('message_deleted', ({ deletedmessageId }) => {
      set((state) => ({
        messages: state.messages.filter((msg) =>
          msg._id !== deletedmessageId)
      }))
    })

    //handle any msg sending error
    socket.on("message_error", (error) => {
      console.error("message error ", error);
    })

    //listener for typing users
    socket.on("user_typing", ({ userId, conversationId, isTyping }) => {
      set((state) => {
        const newusertyping = new Map(state.typingusers);
        if (!newusertyping.has(conversationId)) {
          newusertyping.set(conversationId, new Set())
        }

        const typingset = newusertyping.get(conversationId);
        if (isTyping) {
          typingset.add(userId)
        } else {
          typingset.delete(userId)
        }

        return { typingusers: newusertyping }
      })
    });

    //track online users and offline user
    socket.on("user_status", ({ userId, isonline, lastseen }) => {
      set((state) => {
        const newonlineusers = new Map(state.onlineusers);
        newonlineusers.set(userId, { isonline, lastseen })
        return { onlineusers: newonlineusers }
      })
    });

    //emit status check for all users in conversation
    const { conversation } = get();
    if (conversation?.data?.length > 0) {
      conversation.data?.forEach((conv) => {
        const otherusers = conv.participants.find(
          (p) => p._id !== get().currentUser?._id // Fixed: added optional chaining
        )

        if (otherusers?._id) { // Fixed: added optional chaining
          socket.emit('get_user_status', otherusers._id, (status) => {
            set((state) => {
              const newonlineusers = new Map(state.onlineusers);
              newonlineusers.set(status.userId, { // Fixed: use status.userId instead of state.userId
                isonline: status.isonline,
                lastseen: status.lastseen
              });
              return { onlineusers: newonlineusers }
            })
          })
        }
      })
    }
  },

  setcurrentuser: (user) => set({ currentUser: user }),

  fetchconversation: async () => {
    set({ loading: true, error: null })
    try {
      const { data } = await axiosinstance.get("/chat/conversations")
      set({ conversation: data, loading: false });
      get().initSocketlistener();
      return data;
    } catch (error) {
      set({
        error: error?.response?.data?.message || error?.message,
        loading: false
      })
      return null
    }
  },

  //fetch message for conversation
  fetchmessages: async (conversationId) => {
    if (!conversationId) {
      return;
    }

    set({ loading: true, error: null })
    try {
      const { data } = await axiosinstance.get(`/chat/conversation/${conversationId}/messages`)
      const messagearr = data.data || data || [];

      set({
        messages: messagearr,
        currentconversation: conversationId,
        loading: false,
      })

      //mark as read or unread
      const { markmessageasread } = get();
      markmessageasread();
      return messagearr

    } catch (error) {
      set({
        error: error?.response?.data?.message || error?.message,
        loading: false
      })
      return [];
    }
  },

  //send message in real time
  sendmessage: async (formdata) => {
    const senderId = formdata.get("senderId");
    const receiverId = formdata.get("receiverId");
    const media = formdata.get('media');
    const content = formdata.get('content');
    const messagestatus = formdata.get('messagestatus');

    const socket = getsocket();
    const { conversation } = get();
    let conversationId = null;

    if (conversation?.data?.length > 0) {
      const conversations = conversation.data.find((conv) =>
        conv.participants.some((p) => p._id == senderId) &&
        conv.participants.some((p) => p._id === receiverId)
      );

      if (conversations) {
        conversationId = conversations._id
        set({ currentconversation: conversationId })
      }
    }

    const tempId = `temp-${Date.now()}`;
    const optimisticMessage = {
      _id: tempId,
      sender: { _id: senderId },
      receiver: { _id: receiverId },
      conversation: conversationId,
      imageorvideourl: media && typeof media !== 'string' ? URL.createObjectURL(media) : null,
      content: content,
      contentType: media ? (media.type.startsWith('image') ? 'image' : 'video') : 'text',
      createdAt: new Date().toISOString(),
      messagestatus,
    };
    set(state => ({
      messages: [...state.messages, optimisticMessage]
    }));

    try {
      const data = await axiosinstance.post('/chat/sendmessage', formdata,
        { headers: { 'Content-Type': 'multipart/form-data' } }
      );

      const messagedata = data.data;


      set(state => ({
        messages: state.messages.map(msg =>
          msg._id === tempId ? messagedata : msg
        )
      }));


      return messagedata;
    } catch (error) {
      console.error("error sending message", error);

      set((state) => ({
        messages: state.messages.map((msg) =>
          msg._id === tempId ? { ...msg, messagestatus: "failed" } : msg),
        error: error?.response?.data?.message || error?.message
      }))
      throw error;
    }
  },

  receivemessage: (message) => {
    if (!message) {
      return
    }

    const { currentconversation, currentUser, messages } = get();
    const messageexists = messages.some((msg) => msg._id === message._id);

    if (messageexists) {
      return
    }

    if (message.conversation === currentconversation) {
      set((state) => ({
        messages: [...state.messages, message] // Fixed: proper array spread
      }));

      if (message.receiver?._id === currentUser?._id) {
        get().markmessageasread();
      }
    }

    //update conversation
    set((state) => {
      const updateconversation = state.conversation?.data?.map((conv) => { // Fixed: typo in variable name
        if (conv._id === message.conversation) {
          return {
            ...conv,
            lastMessage: message,
            unreadCount: message?.receiver?._id === currentUser?._id ? (conv.unreadCount || 0) + 1 : conv.unreadCount || 0
          }
        }
        return conv;
      })

      return {
        conversation: {
          ...state.conversation,
          data: updateconversation,
        }
      }
    })
  },

  //mark as read
  markmessageasread: async () => {
    const { messages, currentUser } = get(); // Fixed: changed 'message' to 'messages'

    if (!messages.length || !currentUser) { // Fixed: logic
      return
    }

    const unreadids = messages.filter((msg) =>
      msg.messagestatus !== 'read' && msg.receiver?._id === currentUser?._id
    ).map((msg) => msg._id).filter(Boolean)

    if (unreadids.length === 0) {
      return;
    }

    try {
      const { data } = await axiosinstance.put("/chat/messages/read", {
        messageIds: unreadids
      });

      console.log("message mark as read", data)

      set((state) => ({
        messages: state.messages.map((msg) => // Fixed: changed 'message' to 'messages'
          unreadids.includes(msg._id) ? { ...msg, messagestatus: "read" } : msg)
      }));

      const socket = getsocket();
      if (socket) {
        socket.emit("message_read", {
          messageIds: unreadids,
          senderId: messages[0]?.sender?._id
        })
      }
    } catch (error) {
      console.error("failed to mark message as read", error)
    }
  },

  //delete msg
  deletemessage: async (messageId) => {
    try {
      await axiosinstance.delete(`/chat/messages/${messageId}`);

      set((state) => ({
        messages: state.messages?.filter((msg) => msg?._id !== messageId)
      }))
      return true;
    } catch (error) {
      console.log("error deleting msg", error)
      set({ error: error.response?.data?.message || error.message })
      return false;
    }
  },
  
  addReactions: async (messageId, emoji) => {
    const socket = getsocket(); // Fixed: removed duplicate declaration
    const { currentUser } = get();

    if (socket && currentUser) {
      socket.emit("add_reaction", {
        messageId,   // this must be ObjectId string
        emoji,
        userId: currentUser._id
      })
    }
  },

  starttyping: (receiverId) => {
    const { currentconversation } = get();
    const socket = getsocket();

    if (socket && currentconversation && receiverId) {
      socket.emit("typing_start", {
        conversationId: currentconversation,
        receiverId
      })
    }
  },

  stoptyping: (receiverId) => {
    const { currentconversation } = get();
    const socket = getsocket();

    if (socket && currentconversation && receiverId) {
      socket.emit("typing_stop", {
        conversationId: currentconversation,
        receiverId
      })
    }
  },

  isusertyping: (userId) => {
    const { typingusers, currentconversation } = get();
    if (!currentconversation || !userId) {
      return false;
    }
    const users = typingusers.get(currentconversation);
    return users ? users.has(userId) : false;
  },
  
  isuseronline: (userId) => {
    if (!userId) return null;
    const { onlineusers } = get();
    return onlineusers.get(userId)?.isonline || false;
  },

  getuserlastseen: (userId) => {
    if (!userId) return null;
    const { onlineusers } = get();
    return onlineusers.get(userId)?.lastseen || null;
  },

  cleanup: () => {
    set({
      conversation: [],
      currentconversation: null,
      messages: [], // Fixed: changed 'message' to 'messages'
      onlineusers: new Map(),
      typingusers: new Map(),
    })
  }
}))