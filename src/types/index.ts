export type ApiPostMethods = "POST" | "PUT" | "DELETE";

export type TPayment = "CARD" | "ONLINE";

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
    email: string | null;
    phone: string | null;
    address: string | null;
}

export type TInvalidBuyer = Partial<Record<keyof IBuyer, string>>;

export interface IProductsApiResponse {
    total: number;
    items: IProduct[];
}

export interface ISuccessfullOrder {
    id: string;
    total: number;
}

export type TOrder = {
    [Field in keyof IBuyer]: NonNullable<IBuyer[Field]>;
} & {
    total: number;
    items: string[];
};
