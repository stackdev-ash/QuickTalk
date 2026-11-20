import { create } from "zustand";
import { getsocket } from "../services/chatservice";

export const userchatstore = create((set, get) => ({
  conversation: [],
  currentconversation: null,
  messages: [],
  loading: false,
  error: null,
  onlineusers: new Map(),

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
  }
}))
