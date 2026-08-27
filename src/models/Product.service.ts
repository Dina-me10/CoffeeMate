import { shapeIntoMongooseObjectId } from "../libs/config";
import Errors, { HttpCode, Message } from "../libs/Errors";
import {
  Product,
  ProductInput,
  ProductInquiry,
  ProductUpdateInput,
} from "../libs/types/product";
import { ProductStatus } from "../libs/enums/product.enum";
import ProductModel from "../schema/Product.model";

class ProductService {
  private readonly productModel;

  constructor() {
    this.productModel = ProductModel;
  }

  /** SPA */

  public async getProducts(input: ProductInquiry): Promise<Product[]> {
    const match: Record<string, unknown> = {
      productStatus: ProductStatus.PROCESS,
    };
    if (input.productCollection) match.productCollection = input.productCollection;
    if (input.search)
      match.productName = { $regex: new RegExp(input.search, "i") };

    const sort: Record<string, 1 | -1> = { [input.order || "createdAt"]: -1 };

    const result = await this.productModel
      .find(match)
      .sort(sort)
      .skip((input.page - 1) * input.limit)
      .limit(input.limit)
      .exec();

    return result as unknown as Product[];
  }

  public async getProduct(productId: string, memberId?: string): Promise<Product> {
    const id = shapeIntoMongooseObjectId(productId);

    if (memberId) {
      const mId = shapeIntoMongooseObjectId(memberId);
      const alreadyViewed = await this.productModel
        .findOne({ _id: id, productViewers: mId })
        .exec();

      if (!alreadyViewed) {
        await this.productModel
          .findByIdAndUpdate(id, {
            $inc: { productViews: 1 },
            $addToSet: { productViewers: mId },
          })
          .exec();
      }
    }

    const result = await this.productModel
      .findOne({ _id: id, productStatus: ProductStatus.PROCESS })
      .exec();

    if (!result) throw new Errors(HttpCode.NOT_FOUND, Message.NO_DATA_FOUND);

    return result as unknown as Product;
  }

  /** SSR */

  public async getAllProducts(): Promise<Product[]> {
    const result = await this.productModel.find().exec();
    if (!result) throw new Errors(HttpCode.NOT_FOUND, Message.NO_DATA_FOUND);

    return result as unknown as Product[];
  }

  public async createNewProduct(input: ProductInput): Promise<Product> {
    try {
      const result = await this.productModel.create(input);
      return result as unknown as Product;
    } catch (err) {
      console.error("Error, model:createNewProduct:", err);
      throw new Errors(HttpCode.BAD_REQUEST, Message.CREATE_FAILED);
    }
  }

  public async updateChosenProduct(
    id: string,
    input: ProductUpdateInput
  ): Promise<Product> {
    id = shapeIntoMongooseObjectId(id);
    const result = await this.productModel
      .findOneAndUpdate({ _id: id }, input, { new: true })
      .exec();
    if (!result) throw new Errors(HttpCode.NOT_MODIFIED, Message.UPDATE_FAILED);

    return result as unknown as Product;
  }
}

export default ProductService;