import { IProduct } from "../../types";

export class Products {
    protected products!: IProduct[];
    protected selectedProduct: IProduct | undefined;

    getProducts(): IProduct[] {
        return this.products;
    }

    setProducts(products: IProduct[]) {
        this.products = products;
    }

    getSelectedProduct(): IProduct | undefined {
        return this.selectedProduct;
    }

    getProduct(id: string): IProduct | undefined {
        return this.products.find((product) => product.id === id);
    }

    setSelectedProduct(id: string) {
        this.selectedProduct = this.getProduct(id);
    }
}
