import React from 'react';
export function Table({children, className=''}){ return <div className={'overflow-x-auto '+className}><table className='min-w-full'>{children}</table></div> }
export function TableHeader({children}){ return <thead className='bg-gray-50'><tr>{children}</tr></thead> }
export function TableRow({children}){ return <tr>{children}</tr> }
export function TableHead({children, className=''}){ return <th className={'text-left p-2 font-medium text-sm '+className}>{children}</th> }
export function TableBody({children}){ return <tbody>{children}</tbody> }
export function TableCell({children, className=''}){ return <td className={'p-2 align-top '+className}>{children}</td> }
export default Table;
