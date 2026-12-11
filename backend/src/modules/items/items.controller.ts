import { Request, Response } from "express";
import { ItemsService } from "./items.service";
import { ItemType } from "@prisma/client";

export class ItemsController {
  private itemsService = new ItemsService();

  getAllItems = async (req: Request, res: Response) => {
    try {
      const filters = req.query;
      const items = await this.itemsService.getAllItems(filters);
      res.status(200).json({ success: true, data: items });
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message });
    }
  };

  getItemById = async (req: Request, res: Response) => {
    try {
      const item = await this.itemsService.getItemById(req.params.id);
      res.status(200).json({ success: true, data: item });
    } catch (error: any) {
      res.status(404).json({ success: false, message: error.message });
    }
  };

  reportLostItem = async (req: Request, res: Response) => {
    try {
      const userId = (req as any).user.id;
      const files = req.files as Express.Multer.File[];
      const imagePaths = files ? files.map(f => `/uploads/${f.filename}`) : [];
      
      const item = await this.itemsService.createItem({
        ...req.body,
        itemType: ItemType.LOST,
        reportedById: userId,
        images: imagePaths
      });
      
      res.status(201).json({ success: true, data: item });
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message });
    }
  };

  reportFoundItem = async (req: Request, res: Response) => {
    try {
      const userId = (req as any).user.id;
      const files = req.files as Express.Multer.File[];
      const imagePaths = files ? files.map(f => `/uploads/${f.filename}`) : [];
      
      const item = await this.itemsService.createItem({
        ...req.body,
        itemType: ItemType.FOUND,
        reportedById: userId,
        images: imagePaths
      });
      
      res.status(201).json({ success: true, data: item });
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message });
    }
  };
}
