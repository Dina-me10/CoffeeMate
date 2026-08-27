import { Request, Response } from "express";
import Errors, { HttpCode, Message } from "../libs/Errors";
import { T } from "../libs/types/common";
import ProductService from "../models/Product.service";
import { ProductInput, ProductInquiry } from "../libs/types/product";
import { ProductCollection } from "../libs/enums/product.enum";
import { AdminRequest, MemberRequest } from "../libs/types/member";
import { MemberType } from "../libs/enums/member.enum";

const productService = new ProductService();

const productController: T = {};

/** SPA */

productController.getProducts = async (req: Request, res: Response) => {
  try {
    console.log("getProducts");
    const input: ProductInquiry = {
      order: (req.query.order as string) || "createdAt",
      page: Number(req.query.page) || 1,
      limit: Number(req.query.limit) || 8,
      productCollection: req.query.productCollection as ProductCollection,
      search: req.query.search as string,
    };

    const result = await productService.getProducts(input);
    res.json(result);
  } catch (err) {
    console.log("Error, getProducts:", err);
    if (err instanceof Errors) res.status(err.code).json(err);
    else res.status(Errors.standard.code).json(Errors.standard);
  }
};

productController.getProduct = async (req: MemberRequest, res: Response) => {
  try {
    console.log("getProduct");
    const productId = req.params.id as string;

    /** Only count a view for a logged-in USER, once per member **/
    const sessionMember = req.session?.member;
    const memberId =
      sessionMember && sessionMember.memberType === MemberType.USER
        ? String(sessionMember._id)
        : undefined;

    const result = await productService.getProduct(productId, memberId);
    res.json(result);
  } catch (err) {
    console.log("Error, getProduct:", err);
    if (err instanceof Errors) res.status(err.code).json(err);
    else res.status(Errors.standard.code).json(Errors.standard);
  }
};

/** SSR */

productController.getAllProducts = async (req: Request, res: Response) => {
  try {
    console.log("getAllProducts");
    const data = await productService.getAllProducts();
    console.log("products:", data);
    res.render("products", { products: data });
  } catch (err) {
    console.log("Error, getAllProducts:", err);
    if (err instanceof Errors) res.status(err.code).json(err);
    else res.status(Errors.standard.code).json(Errors.standard);
  }
};

productController.createNewProduct = async (
  req: AdminRequest,
  res: Response
) => {
  try {
    console.log("createNewProduct");
    console.log("req.body:", req.body);

    if (!req.files?.length)
      throw new Errors(HttpCode.INTERNAL_SERVER_ERROR, Message.CREATE_FAILED);

    const data: ProductInput = req.body;
    data.productImages = (req.files as Express.Multer.File[])?.map((ele) => {
      return ele.path;
    });

    await productService.createNewProduct(data);

    res.send(
      `<script> alert("Sucessfull creation "); window.location.replace('/admin/product/all') </script>`
    );
  } catch (err) {
    console.log("Error, createNewProduct:", err);
    const message =
      err instanceof Errors ? err.message : Message.SOMETHING_WENT_WRONG;
    res.send(
      `<script> alert("${message}"); window.location.replace('/admin/product/all') </script>`
    );
  }
};

productController.updateChosenProduct = async (
  req: Request,
  res: Response
) => {
  try {
    console.log("updateChosenProduct");
    const id = req.params.id as string;
    const result = await productService.updateChosenProduct(id, req.body);

    res.status(HttpCode.OK).json({ data: result });
  } catch (err) {
    console.log("Error, updateChosenProduct:", err);
    if (err instanceof Errors) res.status(err.code).json(err);
    else res.status(Errors.standard.code).json(Errors.standard);
  }
};

export default productController;