'use client';

import { useState, useRef, ChangeEvent, FormEvent } from 'react';

type Product = {
  id: number;
  title: string;
  price: number;
  description: string;
  category: string;
  image: string;
  rating: {
    rate: number;
    count: number;
  };
};

type FormData = {
  title: string;
  price: string;
  description: string;
  category: string;
  image: File | null;
};

export default function AddProductForm() {
  const [formData, setFormData] = useState<FormData>({
    title: '',
    price: '',
    description: '',
    category: '',
    image: null,
  });
  
  const [imagePreview, setImagePreview] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // We use the handleInputChange function to handle text inputs changes
  const handleInputChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // here we handle image upload and convert it to base64
  const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // validation of the file type
      if (!file.type.startsWith('image/')) {
        setMessage({ type: 'error', text: 'Please select a valid image file' });
        return;
      }

      // we validate the file size, which is max 2MB
      if (file.size > 2 * 1024 * 1024) {
        setMessage({ type: 'error', text: 'Image size should be less than 2MB' });
        return;
      }

      setFormData(prev => ({ ...prev, image: file }));

      // a preview is created
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // the image is converted to base64
  const convertImageToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = error => reject(error);
    });
  };

  // the form is validated
  const validateForm = (): boolean => {
    if (!formData.title.trim()) {
      setMessage({ type: 'error', text: 'Title is required' });
      return false;
    }
    if (!formData.price || parseFloat(formData.price) <= 0) {
      setMessage({ type: 'error', text: 'Price must be greater than 0' });
      return false;
    }
    if (!formData.description.trim()) {
      setMessage({ type: 'error', text: 'Description is required' });
      return false;
    }
    if (!formData.category.trim()) {
      setMessage({ type: 'error', text: 'Category is required' });
      return false;
    }
    if (!formData.image) {
      setMessage({ type: 'error', text: 'Image is required' });
      return false;
    }
    return true;
  };

  // we check if the form is valid for the submit button
  const isFormValid = () => {
    return (
      formData.title.trim() &&
      formData.price &&
      parseFloat(formData.price) > 0 &&
      formData.description.trim() &&
      formData.category.trim() &&
      formData.image
    );
  };

  // we handle the form submission
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setIsSubmitting(true);
    setMessage(null);

    try {
      // image is converted to base64
      const base64Image = await convertImageToBase64(formData.image!);

      // we prepare the product data for API
      const productData = {
        title: formData.title,
        price: parseFloat(formData.price),
        description: formData.description,
        category: formData.category,
        image: base64Image,
      };

      // the request "POST" is sent to FakeStore API
      const response = await fetch('https://fakestoreapi.com/products', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(productData),
      });

      if (!response.ok) {
        throw new Error('Failed to add product');
      }

      const newProduct = await response.json();
      
      setMessage({ type: 'success', text: 'Product added successfully!' });
      
      // we reset the form
      setFormData({
        title: '',
        price: '',
        description: '',
        category: '',
        image: null,
      });
      setImagePreview('');
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }

      // we fetch the updated products list
      await fetchProducts();

    } catch (error) {
      console.error('Error adding product:', error);
      setMessage({ type: 'error', text: 'Failed to add product. Please try again.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  // we fetch the products from the API
  const fetchProducts = async () => {
    try {
      const res = await fetch('https://fakestoreapi.com/products');
      if (!res.ok) {
        throw new Error('Failed to fetch products');
      }
      const data: Product[] = await res.json();
      setProducts(data);
    } catch (error) {
      console.error('Error fetching products:', error);
    }
  };

  // the variable for our styles
  const styles = `
    .form-container {
      max-width: 600px;
      margin: 0 auto;
      padding: 20px;
      font-family: Arial, sans-serif;
    }
    
    .form-group {
      margin-bottom: 20px;
    }
    
    .form-label {
      display: block;
      margin-bottom: 5px;
      font-weight: bold;
      color: #333;
    }
    
    .form-input,
    .form-textarea,
    .form-file {
      width: 100%;
      padding: 10px;
      border: 1px solid #ddd;
      border-radius: 4px;
      font-size: 14px;
      box-sizing: border-box;
    }
    
    .form-textarea {
      min-height: 100px;
      resize: vertical;
    }
    
    .form-input:focus,
    .form-textarea:focus {
      outline: none;
      border-color: #007bff;
      box-shadow: 0 0 0 2px rgba(0, 123, 255, 0.25);
    }
    
    .image-preview {
      margin-top: 10px;
      text-align: center;
    }
    
    .image-preview img {
      max-width: 200px;
      max-height: 200px;
      border: 1px solid #ddd;
      border-radius: 4px;
      padding: 5px;
    }
    
    .submit-btn {
      width: 100%;
      padding: 12px;
      background-color: #007bff;
      color: white;
      border: none;
      border-radius: 4px;
      font-size: 16px;
      cursor: pointer;
      transition: background-color 0.2s;
    }
    
    .submit-btn:hover:not(:disabled) {
      background-color: #0056b3;
    }
    
    .submit-btn:disabled {
      background-color: #6c757d;
      cursor: not-allowed;
    }
    
    .message {
      padding: 10px;
      margin: 20px 0;
      border-radius: 4px;
      text-align: center;
    }
    
    .message-success {
      background-color: #d4edda;
      color: #155724;
      border: 1px solid #c3e6cb;
    }
    
    .message-error {
      background-color: #f8d7da;
      color: #721c24;
      border: 1px solid #f5c6cb;
    }
    
    .products-table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 40px;
    }
    
    .products-table th,
    .products-table td {
      border: 1px solid #ddd;
      padding: 8px;
      text-align: left;
    }
    
    .products-table th {
      background-color: #f2f2f2;
      font-weight: bold;
    }
    
    .products-table img {
      max-width: 50px;
      height: auto;
    }
    
    .section-title {
      margin-top: 40px;
      margin-bottom: 20px;
      color: #333;
      border-bottom: 2px solid #007bff;
      padding-bottom: 10px;
    }
  `;

  return (
    <div className="form-container">
      <style>{styles}</style>
      
      <h1>Add New Product</h1>
      
      {message && (
        <div className={`message message-${message.type}`}>
          {message.text}
        </div>
      )}
      
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="title" className="form-label">
            Title *
          </label>
          <input
            type="text"
            id="title"
            name="title"
            value={formData.title}
            onChange={handleInputChange}
            className="form-input"
            placeholder="Enter product title"
          />
        </div>
        
        <div className="form-group">
          <label htmlFor="price" className="form-label">
            Price *
          </label>
          <input
            type="number"
            id="price"
            name="price"
            value={formData.price}
            onChange={handleInputChange}
            className="form-input"
            placeholder="Enter product price"
            min="0"
            step="0.01"
          />
        </div>
        
        <div className="form-group">
          <label htmlFor="description" className="form-label">
            Description *
          </label>
          <textarea
            id="description"
            name="description"
            value={formData.description}
            onChange={handleInputChange}
            className="form-textarea"
            placeholder="Enter product description"
          />
        </div>
        
        <div className="form-group">
          <label htmlFor="category" className="form-label">
            Category *
          </label>
          <input
            type="text"
            id="category"
            name="category"
            value={formData.category}
            onChange={handleInputChange}
            className="form-input"
            placeholder="Enter product category"
          />
        </div>
        
        <div className="form-group">
          <label htmlFor="image" className="form-label">
            Image *
          </label>
          <input
            type="file"
            id="image"
            name="image"
            onChange={handleImageChange}
            className="form-file"
            accept="image/*"
            ref={fileInputRef}
          />
          {imagePreview && (
            <div className="image-preview">
              <img src={imagePreview} alt="Preview" />
            </div>
          )}
        </div>
        
        <button
          type="submit"
          className="submit-btn"
          disabled={isSubmitting || !isFormValid()}
        >
          {isSubmitting ? 'Adding Product...' : 'Add Product'}
        </button>
      </form>
      
      <h2 className="section-title">All Products</h2>
      <div className="table-container">
        <table className="products-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Image</th>
              <th>Title</th>
              <th>Category</th>
              <th>Price</th>
              <th>Rating</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <tr key={product.id}>
                <td>{product.id}</td>
                <td>
                  <img src={product.image} alt={product.title} />
                </td>
                <td>{product.title}</td>
                <td>{product.category}</td>
                <td>${product.price.toFixed(2)}</td>
                <td>{product.rating.rate} ★ ({product.rating.count})</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
