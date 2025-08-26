import React from 'react';
export function Form({children, ...props}){ return <form {...props} className={'space-y-4 '+(props.className||'')}>{children}</form> }
export function FormItem({children}){ return <div>{children}</div> }
export function FormLabel({children}){ return <label className='block text-sm font-medium mb-1'>{children}</label> }
export function FormMessage({children}){ return <p className='text-sm text-red-600'>{children}</p> }
export default Form;
