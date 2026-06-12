import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import ContactList from "@/pages/ContactList";
import ChatRoom from "@/pages/ChatRoom";
import NewContact from "@/pages/NewContact";

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<ContactList />} />
        <Route path="/chat/:contactId" element={<ChatRoom />} />
        <Route path="/new-contact" element={<NewContact />} />
      </Routes>
    </Router>
  );
}
