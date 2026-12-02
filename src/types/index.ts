export type ApiPostMethods = "POST" | "PUT" | "DELETE";

export type TPayment = "CARD" | "ONLINE";

export interface IInvalidBuyer {
    payment?: string;
    email?: string;
    phone?: string;
    address?: string;
}

export interface IApi {
    get<T extends object>(uri: string): Promise<T>;
    post<T extends object>(
        uri: string,
        data: object,
        method?: ApiPostMethods,
    ): Promise<T>;
}

export interface IProduct {
    id: string;
    description: string;
    image: string;
    title: string;
    category: string;
    price: number | null;
}

export interface IBuyer {
    payment: TPayment | null;
    email: string | undefined;
    phone: string | undefined;
    address: string | undefined;
}

export interface IProductsApiResponse {
    total: number;
    items: IProduct[];
}

export interface ISuccessfullOrder {
    id: string;
    total: number;
}

export interface IOrder extends IBuyer {
    total: number;
    items: string[];
}
