import React from 'react'; export function Toast({children}){ return <div className='fixed bottom-6 right-6 bg-black text-white px-4 py-2 rounded-md shadow'>{children}</div> } export default Toast;
