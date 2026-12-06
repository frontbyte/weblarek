import { IProduct } from "../types";

export function cloneItems(items: IProduct[]): IProduct[] {
    return items.map((item: IProduct) => ({ ...item }));
}
