export interface MyGymsCardInfo{
    id: number,
    name: string,
    website: string,
    image: string,
    membershipDetails: string,
    addresses: {
        id: number,
        street: string,
        number: number
    }[]
    photos: string[]
}