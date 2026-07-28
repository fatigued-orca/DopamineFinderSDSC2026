import { Router } from "express";
import { addFriend, getMyFriendCode, getMyFriends, removeFriend } from "../controllers/friendController";
import { requireAuth } from "../middleware/requireAuth";
import { validateAddFriendBody } from "../middleware/validateAddFriendBody";

const friendRoutes = Router();

friendRoutes.use(requireAuth);

friendRoutes.get("/code", getMyFriendCode);
friendRoutes.post("/", validateAddFriendBody, addFriend);
friendRoutes.get("/", getMyFriends);
friendRoutes.delete("/:friendId", removeFriend);

export { friendRoutes };
