import { IProduct } from "../../types";
import { cloneItems, findItemById } from "../../utils/utils";

export class Products {
    protected products: IProduct[] = [];
    protected selectedProduct: IProduct | undefined;

    getProducts(): IProduct[] {
        return cloneItems(this.products);
    }

    setProducts(products: IProduct[]) {
        this.products = cloneItems(products);
    }

    getProduct(id: string): IProduct | undefined {
        const foundProduct = findItemById(id, this.products);
        if (foundProduct) {
            return { ...foundProduct };
        }
    }

    setSelectedProduct(id: string) {
        this.selectedProduct = findItemById(id, this.products);
    }

    getSelectedProduct(): IProduct | undefined {
        if (this.selectedProduct) {
            return { ...this.selectedProduct };
        }
    }
}
