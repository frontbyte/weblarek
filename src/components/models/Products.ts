import { IProduct } from "../../types";
import { cloneItems } from "../../utils/arrayUtils";
import { IEvents } from "../base/Events";

export class Products {
    protected products: IProduct[] = [];
    protected selectedProductId: string | undefined;

    constructor(protected events: IEvents) {}

    private findProductById(id: string): IProduct | undefined {
        return this.products.find((product: IProduct) => product.id === id);
    }

    getProducts(): IProduct[] {
        return cloneItems(this.products);
    }

    setProducts(products: IProduct[]): void {
        this.products = cloneItems(products);
        const id = this.selectedProductId;
        if (id !== undefined && !this.findProductById(id)) {
            this.selectedProductId = undefined;
        }
        this.events.emit("products:changed");
    }

    getProduct(id: string): IProduct | undefined {
        const foundProduct = this.findProductById(id);
        if (foundProduct) {
            return { ...foundProduct };
        }
    }

    setSelectedProduct(id: string): void {
        this.selectedProductId = this.findProductById(id)?.id;
        this.events.emit("products:selected");
    }

    getSelectedProduct(): IProduct | undefined {
        const id = this.selectedProductId;
        return id === undefined ? undefined : this.getProduct(id);
    }
}
