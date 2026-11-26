import React, { useState } from "react";
import usethemestore from "../../store/themestore";
import useuserstore from "../../store/useuserstore";
import uselayoutstore from "../../store/layoutstore";

const ChatList = ({ contacts }) => {
  const setselectedContact = uselayoutstore(
    (state) => state.setselectedContact,
  );
  const selectedContact = uselayoutstore((state) => state.selectedContact);
  const { theme } = usethemestore();
  const { user } = useuserstore();
  const [searchterm, setsearchterm] = useState("");

  const filtercontact = contacts?.filter((contact) =>
    contact?.username?.toLowerCase().includes(searchterm.toLowerCase()),
  );
}

export default ChatList;