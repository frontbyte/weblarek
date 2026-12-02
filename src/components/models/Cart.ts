import { IProduct } from "../../types";

export class Cart {
    protected products: IProduct[] = [];

    getProducts(): IProduct[] {
        return this.products;
    }

    addProduct(product: IProduct) {
        this.products.push(product);
    }

    deleteProduct(product: IProduct) {
        const indexToDelete: number = this.products.findIndex(
            (currentProduct) => currentProduct.id === product.id,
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
