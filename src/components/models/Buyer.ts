import { TPayment, IBuyer, TInvalidBuyer } from "../../types";
import { IEvents } from "../base/Events";

export class Buyer {
    protected payment: TPayment | null = null;
    protected email: string | null = null;
    protected phone: string | null = null;
    protected address: string | null = null;

    constructor(protected events: IEvents) {}

    validateBuyer(): TInvalidBuyer {
        const result: TInvalidBuyer = {};

        if (!this.payment || !this.payment.trim()) {
            result.payment = "Не выбран вид оплаты";
        }
        if (!this.email || !this.email.trim()) {
            result.email = "Не указан email";
        }
        if (!this.phone || !this.phone.trim()) {
            result.phone = "Не указан телефон";
        }
        if (!this.address || !this.address.trim()) {
            result.address = "Не указан адрес";
        }
        return result;
    }

    setBuyer(buyer: Partial<IBuyer>) {
        if (buyer.payment !== undefined) {
            this.payment = buyer.payment;
        }
        if (buyer.email !== undefined) {
            this.email = buyer.email;
        }
        if (buyer.phone !== undefined) {
            this.phone = buyer.phone;
        }
        if (buyer.address !== undefined) {
            this.address = buyer.address;
        }
        this.events.emit("buyer:changed");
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
        this.email = null;
        this.phone = null;
        this.address = null;
        this.events.emit("buyer:changed");
    }
}
