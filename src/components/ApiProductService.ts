import { IApi } from "../types";
import { IProductsApiResponse, ISuccessfullOrder, TOrder } from "../types";

export class ApiProductService {
    private readonly api: IApi;

    constructor(api: IApi) {
        this.api = api;
    }

    getProducts(): Promise<IProductsApiResponse> {
        return this.api.get("/product/");
    }

    postOrder(order: TOrder): Promise<ISuccessfullOrder> {
        return this.api.post("/order/", order);
    }
}
