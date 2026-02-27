export interface Review{
    id: number,
    description: string,
    rating: number,
    createdAt: Date,
    addressId: number,
    images: string[],
    userEmail: string
}