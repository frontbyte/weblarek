import { IApi } from "../types";
import { IProductsApiResponse, ISuccessfullOrder, IOrder } from "../types";

export class ApiProductService {
    api: IApi;

    constructor(api: IApi) {
        this.api = api;
    }

    getProducts(): Promise<IProductsApiResponse> {
        return this.api.get("/product/");
    }

    postOrder(order: IOrder): Promise<ISuccessfullOrder> {
        return this.api.post("/order/", order);
    }
}
