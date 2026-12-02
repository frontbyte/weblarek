import { TPayment, IBuyer, IInvalidBuyer } from "../../types";

export class Buyer implements IBuyer {
    payment: TPayment | null = null;
    email: string | undefined;
    phone: string | undefined;
    address: string | undefined;

    validateBuyer(): IInvalidBuyer {
        const result: IInvalidBuyer = {};
        if (!this.payment) {
            result.payment = "Не выбран вид оплаты";
        }
        if (!this.email) {
            result.email = "Не указан email";
        }
        if (!this.phone) {
            result.phone = "Не указан телефон";
        }
        if (!this.address) {
            result.address = "Не указан адрес";
        }
        return result;
    }

    setBuyer(buyer: IBuyer) {
        this.payment = buyer.payment ?? this.payment;
        this.email = buyer.email ?? this.email;
        this.phone = buyer.phone ?? this.phone;
        this.address = buyer.address ?? this.address;
    }

    getBuyer(): IBuyer {
        return {
            payment: this.payment,
            email: this.email,
            phone: this.phone,
            address: this.address,
        };
    }

    clear() {
        this.payment = null;
        this.email = "";
        this.phone = "";
        this.address = "";
    }
}
