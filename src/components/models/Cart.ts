import { IProduct } from "../../types";
import { cloneItems } from "../../utils/arrayUtils";

export class Cart {
    protected products: IProduct[] = [];

    getProducts(): IProduct[] {
        return cloneItems(this.products);
    }

    addProduct(product: IProduct) {
        this.products.push({ ...product });
    }

    deleteProduct(id: string) {
        const indexToDelete: number = this.products.findIndex(
            (currentProduct) => currentProduct.id === id,
        );
        if (indexToDelete >= 0) {
            this.products.splice(indexToDelete, 1);
        }
    }

    clear() {
        this.products = [];
    }

    getProductsCount(): number {
        return this.products.length;
    }

    getTotal(): number {
        return this.products.reduce((sum, product) => {
            if (product.price) {
                return (sum += product.price);
            } else {
                return sum;
            }
        }, 0);
    }

    isInCart(id: string): boolean {
        return this.products.some((product) => product.id === id);
    }
}
