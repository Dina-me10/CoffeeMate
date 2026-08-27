import { ObjectId } from "mongoose";
import OrderModel from "../schema/Order.model";
import OrderItemModel from "../schema/OrderItem.model";
import ProductModel from "../schema/Product.model";
import Errors, { HttpCode, Message } from "../libs/Errors";
import { shapeIntoMongooseObjectId } from "../libs/config";
import {
  Order,
  OrderInquiry,
  OrderItemInput,
  OrderUpdateInput,
} from "../libs/types/order";
import { OrderStatus } from "../libs/enums/order.enum";

const DELIVERY_FEE = 5000;

class OrderService {
  private readonly orderModel;
  private readonly orderItemModel;
  private readonly productModel;

  constructor() {
    this.orderModel = OrderModel;
    this.orderItemModel = OrderItemModel;
    this.productModel = ProductModel;
  }

  /** SPA */

  public async createOrder(
    memberId: ObjectId,
    input: OrderItemInput[]
  ): Promise<Order> {
    if (!input.length)
      throw new Errors(HttpCode.BAD_REQUEST, Message.CREATE_FAILED);

    try {
      const itemsTotal = input.reduce(
        (acc, item) => acc + item.itemQuantity * item.itemPrice,
        0
      );
      const orderDelivery = itemsTotal === 0 ? 0 : DELIVERY_FEE;
      const orderTotal = itemsTotal + orderDelivery;

      const newOrder = await this.orderModel.create({
        memberId,
        orderTotal,
        orderDelivery,
        orderStatus: OrderStatus.PAUSE,
      });

      const orderItemsInput = input.map((item) => ({
        itemQuantity: item.itemQuantity,
        itemPrice: item.itemPrice,
        productId: item.productId,
        orderId: newOrder._id,
      }));

      await this.orderItemModel.insertMany(orderItemsInput);

      /** reduce product stock **/
      for (const item of input) {
        await this.productModel
          .findByIdAndUpdate(shapeIntoMongooseObjectId(item.productId), {
            $inc: { productLeftCount: -item.itemQuantity },
          })
          .exec();
      }

      const result = await this.getOrderById(newOrder._id as ObjectId);
      return result;
    } catch (err) {
      console.error("Error, model:createOrder:", err);
      throw new Errors(HttpCode.BAD_REQUEST, Message.CREATE_FAILED);
    }
  }

  public async getOrderById(orderId: ObjectId): Promise<Order> {
    const result = await this.orderModel
      .aggregate([
        { $match: { _id: orderId } },
        {
          $lookup: {
            from: "orderitems",
            localField: "_id",
            foreignField: "orderId",
            as: "orderItems",
          },
        },
        {
          $lookup: {
            from: "products",
            localField: "orderItems.productId",
            foreignField: "_id",
            as: "productData",
          },
        },
      ])
      .exec();

    if (!result.length)
      throw new Errors(HttpCode.NOT_FOUND, Message.NO_DATA_FOUND);

    return result[0] as unknown as Order;
  }

  public async getMyOrders(
    memberId: ObjectId,
    input: OrderInquiry
  ): Promise<Order[]> {
    const match: Record<string, unknown> = {
      memberId,
      orderStatus: input.orderStatus,
    };

    const result = await this.orderModel
      .aggregate([
        { $match: match },
        { $sort: { createdAt: -1 } },
        { $skip: (input.page - 1) * input.limit },
        { $limit: input.limit },
        {
          $lookup: {
            from: "orderitems",
            localField: "_id",
            foreignField: "orderId",
            as: "orderItems",
          },
        },
        {
          $lookup: {
            from: "products",
            localField: "orderItems.productId",
            foreignField: "_id",
            as: "productData",
          },
        },
      ])
      .exec();

    return result as unknown as Order[];
  }

  public async updateOrder(
    memberId: ObjectId,
    input: OrderUpdateInput
  ): Promise<Order> {
    const orderId = shapeIntoMongooseObjectId(input.orderId);

    const result = await this.orderModel
      .findOneAndUpdate(
        { _id: orderId, memberId },
        { orderStatus: input.orderStatus },
        { new: true }
      )
      .exec();

    if (!result) throw new Errors(HttpCode.NOT_MODIFIED, Message.UPDATE_FAILED);

    return this.getOrderById(result._id as ObjectId);
  }
}

export default OrderService;
