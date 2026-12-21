import Link from 'next/link';
export default function NotFound() {
  return (
    <div className='container-shell flex min-h-[60vh] flex-col items-center justify-center py-16 text-center'>
      <p className='text-sm font-semibold uppercase tracking-[0.2em] text-primary'>404</p>
      <h1 className='mt-3 font-display text-4xl font-bold'>Page not found</h1>
      <p className='mt-4 max-w-md text-muted-foreground'>The page you’re looking for doesn’t exist or has been moved.</p>
      <Link href='/' className='mt-6 inline-flex h-11 items-center rounded-xl bg-primary px-5 text-sm font-semibold text-white'>Back to home</Link>
    </div>
  );
}
