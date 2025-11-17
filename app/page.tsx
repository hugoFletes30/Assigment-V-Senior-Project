import ProductPage from "./product/page";
import AddProductForm from "./add-product-form/page";

export default function Home() {
  return (
    <>
      <h1>Hello React</h1>
      <AddProductForm />
      <ProductPage />
    </>
  );
}