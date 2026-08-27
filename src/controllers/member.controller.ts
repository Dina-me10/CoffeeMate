import { NextFunction, Response } from "express";
import { T } from "../libs/types/common";
import MemberService from "../models/member.service";
import {
  LoginInput,
  Member,
  MemberInput,
  MemberRequest,
  MemberUpdateInput,
} from "../libs/types/member";
import Errors, { HttpCode, Message } from "../libs/Errors";
import { MemberType } from "../libs/enums/member.enum";

const memberService = new MemberService();

const memberController: T = {};

memberController.signup = async (req: MemberRequest, res: Response) => {
  try {
    console.log("signup");
    const input: MemberInput = req.body;
    input.memberType = MemberType.USER;

    const result: Member = await memberService.signup(input);

    req.session.member = result;
    req.session.save(function () {
      res.json({ member: result });
    });
  } catch (err) {
    console.log("Error, signup:", err);
    if (err instanceof Errors) res.status(err.code).json(err);
    else res.status(Errors.standard.code).json(Errors.standard);
  }
};

memberController.login = async (req: MemberRequest, res: Response) => {
  try {
    console.log("login");
    const input: LoginInput = req.body;
    const result = await memberService.login(input);

    req.session.member = result;
    req.session.save(function () {
      res.json({ member: result });
    });
  } catch (err) {
    console.log("Error, login:", err);
    if (err instanceof Errors) res.status(err.code).json(err);
    else res.status(Errors.standard.code).json(Errors.standard);
  }
};

memberController.logout = async (req: MemberRequest, res: Response) => {
  try {
    console.log("logout");
    req.session.destroy(function () {
      res.json({ result: true });
    });
  } catch (err) {
    console.log("Error, logout:", err);
    if (err instanceof Errors) res.status(err.code).json(err);
    else res.status(Errors.standard.code).json(Errors.standard);
  }
};

memberController.updateMember = async (req: MemberRequest, res: Response) => {
  try {
    console.log("updateMember");
    if (!req.member)
      throw new Errors(HttpCode.UNAUTHORIZED, Message.NOT_AUTHENTICATED);

    const input: MemberUpdateInput = req.body;
    input._id = req.member._id;

    const file = req.file;
    if (file) input.memberImage = file.path;

    const result = await memberService.updateMember(input);

    req.session.member = result;
    req.session.save(function () {
      res.json({ result });
    });
  } catch (err) {
    console.log("Error, updateMember:", err);
    if (err instanceof Errors) res.status(err.code).json(err);
    else res.status(Errors.standard.code).json(Errors.standard);
  }
};

memberController.getTopUsers = async (req: MemberRequest, res: Response) => {
  try {
    console.log("getTopUsers");
    const result = await memberService.getTopUsers();
    res.json(result);
  } catch (err) {
    console.log("Error, getTopUsers:", err);
    if (err instanceof Errors) res.status(err.code).json(err);
    else res.status(Errors.standard.code).json(Errors.standard);
  }
};

memberController.getRestaurant = async (req: MemberRequest, res: Response) => {
  try {
    console.log("getRestaurant");
    const result = await memberService.getRestaurant();
    res.json(result);
  } catch (err) {
    console.log("Error, getRestaurant:", err);
    if (err instanceof Errors) res.status(err.code).json(err);
    else res.status(Errors.standard.code).json(Errors.standard);
  }
};

/** SPA auth guard: only logged-in USER members can pass **/
memberController.verifyAuth = (
  req: MemberRequest,
  res: Response,
  next: NextFunction
) => {
  if (req.session?.member?.memberType === MemberType.USER) {
    req.member = req.session.member;
    next();
  } else {
    res
      .status(HttpCode.UNAUTHORIZED)
      .json({ code: HttpCode.UNAUTHORIZED, message: Message.NOT_AUTHENTICATED });
  }
};

export default memberController;
