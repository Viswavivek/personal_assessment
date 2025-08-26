import React from 'react';
export function Dialog({open=false, onOpenChange, children, className=''}){
  if(!open) return null;
  return <div className='fixed inset-0 z-50 flex items-center justify-center p-4'>
    <div className='fixed inset-0 bg-black/40' onClick={()=>onOpenChange && onOpenChange(false)} />
    <div className={'z-10 '+className}>{children}</div>
  </div>
}
export function DialogContent({children, className=''}){ return <div className={'bg-white rounded-lg shadow p-6 '+className}>{children}</div> }
export function DialogHeader({children}){ return <div className='mb-4'>{children}</div> }
export function DialogTitle({children}){ return <h3 className='text-lg font-semibold'>{children}</h3> }
export function DialogFooter({children}){ return <div className='mt-4 flex justify-end gap-2'>{children}</div> }
export default Dialog;
