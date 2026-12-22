import CustomerDetailPage from './customer-detail'

export function generateStaticParams() {
  return [{ id: '_' }]
}

export const dynamicParams = false

export default function Page() {
  return <CustomerDetailPage />
}
