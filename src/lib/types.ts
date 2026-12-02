export type Category='Food & groceries'|'Transport'|'Housing'|'Utilities'|'Shopping'|'Health'|'Education'|'Giving'|'Entertainment'|'Income'|'Other';
export type Transaction={id:string;description:string;merchant:string;amount:number;direction:'in'|'out';category:Category;source:'mpesa'|'bank'|'cash'|'manual';date:string;owner:'You'|'Household'};
