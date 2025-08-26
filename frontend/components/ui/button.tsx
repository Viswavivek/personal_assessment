import React from 'react';
export function Button({ children, className='', variant='default', ...props }){
  const base = 'px-4 py-2 rounded-md font-medium focus:outline-none';
  const variants = {
    default: 'bg-blue-600 text-white hover:bg-blue-700',
    secondary: 'bg-gray-100 text-gray-800 hover:bg-gray-200',
    destructive: 'bg-red-600 text-white hover:bg-red-700',
    ghost: 'bg-transparent'
  };
  return <button className={`${base} ${variants[variant] || variants.default} ${className}`} {...props}>{children}</button>
}
export default Button;
