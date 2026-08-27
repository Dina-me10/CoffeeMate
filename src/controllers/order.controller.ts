import { Response } from "express";
import { T } from "../libs/types/common";
import OrderService from "../models/order.service";
import Errors, { HttpCode, Message } from "../libs/Errors";
import { MemberRequest } from "../libs/types/member";
import { OrderInquiry, OrderItemInput, OrderUpdateInput } from "../libs/types/order";
import { OrderStatus } from "../libs/enums/order.enum";
import { shapeIntoMongooseObjectId } from "../libs/config";

const orderService = new OrderService();

const orderController: T = {};

orderController.createOrder = async (req: MemberRequest, res: Response) => {
  try {
    console.log("createOrder");
    if (!req.member)
      throw new Errors(HttpCode.UNAUTHORIZED, Message.NOT_AUTHENTICATED);

    const input: OrderItemInput[] = req.body;
    const memberId = shapeIntoMongooseObjectId(req.member._id);

    const result = await orderService.createOrder(memberId, input);
    res.json(result);
  } catch (err) {
    console.log("Error, createOrder:", err);
    if (err instanceof Errors) res.status(err.code).json(err);
    else res.status(Errors.standard.code).json(Errors.standard);
  }
};

orderController.getMyOrders = async (req: MemberRequest, res: Response) => {
  try {
    console.log("getMyOrders");
    if (!req.member)
      throw new Errors(HttpCode.UNAUTHORIZED, Message.NOT_AUTHENTICATED);

    const memberId = shapeIntoMongooseObjectId(req.member._id);
    const input: OrderInquiry = {
      page: Number(req.query.page) || 1,
      limit: Number(req.query.limit) || 5,
      orderStatus: (req.query.orderStatus as OrderStatus) || OrderStatus.PAUSE,
    };

    const result = await orderService.getMyOrders(memberId, input);
    res.json(result);
  } catch (err) {
    console.log("Error, getMyOrders:", err);
    if (err instanceof Errors) res.status(err.code).json(err);
    else res.status(Errors.standard.code).json(Errors.standard);
  }
};

orderController.updateOrder = async (req: MemberRequest, res: Response) => {
  try {
    console.log("updateOrder");
    if (!req.member)
      throw new Errors(HttpCode.UNAUTHORIZED, Message.NOT_AUTHENTICATED);

    const memberId = shapeIntoMongooseObjectId(req.member._id);
    const input: OrderUpdateInput = req.body;

    const result = await orderService.updateOrder(memberId, input);
    res.json(result);
  } catch (err) {
    console.log("Error, updateOrder:", err);
    if (err instanceof Errors) res.status(err.code).json(err);
    else res.status(Errors.standard.code).json(Errors.standard);
  }
};

export default orderController;
