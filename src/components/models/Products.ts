import { IProduct } from "../../types";
import { cloneItems } from "../../utils/arrayUtils";

export class Products {
    protected products: IProduct[] = [];
    protected selectedProduct: IProduct | undefined;

    private findProductById(id: string): IProduct | undefined {
        return this.products.find((product: IProduct) => product.id === id);
    }

    getProducts(): IProduct[] {
        return cloneItems(this.products);
    }

    setProducts(products: IProduct[]) {
        this.products = cloneItems(products);
    }

    getProduct(id: string): IProduct | undefined {
        const foundProduct = this.findProductById(id);
        if (foundProduct) {
            return { ...foundProduct };
        }
    }

    setSelectedProduct(id: string) {
        this.selectedProduct = this.findProductById(id);
    }

    getSelectedProduct(): IProduct | undefined {
        if (this.selectedProduct) {
            return { ...this.selectedProduct };
        }
    }
}
