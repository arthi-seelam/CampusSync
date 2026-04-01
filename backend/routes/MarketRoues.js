import express from "express"
import { createMarketplaceItem, getAllMarketplaceItems, getMarketplaceItemById, deleteMarketplaceItem, updateMarketplaceItem } from "../controllers/MarketPlace.js"
import { isAuth } from "../middlewares/isAuth.js"
import { upload } from "../middlewares/multer.js"

const router = express.Router()

router.get("/", getAllMarketplaceItems)
router.get("/:id", getMarketplaceItemById)
router.post("/create", isAuth, upload.array("images", 5), createMarketplaceItem)
router.delete("/:id", isAuth, deleteMarketplaceItem)
router.put("/:id", isAuth, upload.array("images", 5), updateMarketplaceItem)

export default router