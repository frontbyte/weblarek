import { IApi } from "../types";
import { IProductsApiResponse, ISuccessfullOrder, IOrder } from "../types";

export class ApiProductService {
    api: IApi;

    constructor(Api: IApi) {
        this.api = Api;
    }

    getProducts(): Promise<IProductsApiResponse> {
        return this.api.get("/product/");
    }

    postOrder(order: IOrder): Promise<ISuccessfullOrder> {
        return this.api.post("/order/", order);
    }
}
