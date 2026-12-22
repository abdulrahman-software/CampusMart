import { createProduct, updateProduct } from "@/app/actions";
import type { Category, Product } from "@prisma/client";

type Props = { categories: Category[]; product?: Product };

export function ProductForm({ categories, product }: Props) {
  const action = product ? updateProduct.bind(null, product.id) : createProduct;
  return (
    <form action={action} className="form-grid" encType="multipart/form-data">
      <label htmlFor="product-title">Title</label>
      <input className="input" defaultValue={product?.title} id="product-title" maxLength={120} minLength={3} name="title" required />
      <label htmlFor="product-description">Description</label>
      <textarea className="input" defaultValue={product?.description} id="product-description" maxLength={5000} minLength={10} name="description" required rows={5} />
      <label htmlFor="product-category">Category</label>
      <select className="input" defaultValue={product?.categoryId ?? ""} id="product-category" name="categoryId" required>
        <option disabled value="">Choose category</option>
        {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
      </select>
      <label htmlFor="product-price">Price (PKR)</label>
      <input className="input" defaultValue={product ? (product.priceCents / 100).toFixed(2) : ""} id="product-price" max="9999999.99" min="0.01" name="price" required step="0.01" type="number" />
      <label htmlFor="product-stock">Stock</label>
      <input className="input" defaultValue={product?.stock ?? 1} id="product-stock" max="100000" min="0" name="stock" required type="number" />
      <label htmlFor="product-status">Listing status</label>
      <select className="input" defaultValue={product?.status ?? "DRAFT"} id="product-status" name="status">
        <option value="DRAFT">Draft</option>
        <option value="PUBLISHED">Published</option>
      </select>
      <label htmlFor="product-images">Images (up to 5 total, 5 MB each)</label>
      <input accept="image/jpeg,image/png,image/webp" className="input" id="product-images" multiple name="images" type="file" />
      <button className="btn">{product ? "Save changes" : "Create listing"}</button>
    </form>
  );
}
