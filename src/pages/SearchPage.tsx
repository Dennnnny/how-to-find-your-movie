import { useSearchParams } from "react-router"

export default function SearchPage() {
  const [searchParams] = useSearchParams()
  const query = searchParams.get('query')

  return <>search page : {query}</>
}