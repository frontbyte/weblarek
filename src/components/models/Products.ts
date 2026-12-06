import { IProduct } from "../../types";
import { cloneItems } from "../../utils/arrayUtils";

export class Products {
    protected products: IProduct[] = [];
    protected selectedProductId: string | undefined;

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
    }

    getProduct(id: string): IProduct | undefined {
        const foundProduct = this.findProductById(id);
        if (foundProduct) {
            return { ...foundProduct };
        }
    }

    setSelectedProduct(id: string): void {
        this.selectedProductId = this.findProductById(id)?.id;
    }

    getSelectedProduct(): IProduct | undefined {
        const id = this.selectedProductId;
        return id === undefined ? undefined : this.getProduct(id);
    }
}
