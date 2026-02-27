import { Address } from "./address";

export interface Gym{
    ID: number;
    NAME: string;
    IMAGE: string;
    WEBSITE: string;
    photos: string[];
    MEMBERSHIP_DETAILS:string;
    ADDRESSES: Address[];
}