import queryString from 'query-string'
import { useEffect, useRef, useState } from 'react'

export interface ClientQuery {
    query?: Record<string, any> | string
    search?: string
    sort?: string[] | string
    fields?: string[] | string
    isPaginated?: boolean
    currentPage?: number
    pageSize?: number
    cursor?: string
}

export interface ClientQueryProps extends Partial<ClientQuery> {}

export const generateQueryParams = (clientQuery: ClientQuery): ClientQuery => {
    const query =
        typeof clientQuery.query === 'string'
            ? clientQuery.query
            : queryString.stringify(clientQuery.query, {
                  skipNull: true,
                  skipEmptyString: true,
              })

    const sort = Array.isArray(clientQuery.sort) ? clientQuery.sort.join(',') : clientQuery.sort
    const fields = Array.isArray(clientQuery.fields)
        ? clientQuery.fields.join(',')
        : clientQuery.fields

    return {
        ...clientQuery,
        query,
        sort,
        fields,
    }
}

const defaultQuery: ClientQuery = {
    query: {},
    search: '',
    sort: [],
    fields: [],
    isPaginated: true,
    currentPage: 1,
    pageSize: 50,
}

const useClientQuery = (props?: ClientQueryProps) => {
    const [clientQuery, setclientQuery] = useState<ClientQuery>(defaultQuery)
    const [currentPage, setCurrentPage] = useState<number>(defaultQuery.currentPage || 1)
    const [pageSize, setPageSize] = useState<number>(props?.pageSize || defaultQuery.pageSize || 50)
    const [cursor, setCursor] = useState<string>(props?.cursor || defaultQuery.cursor || null)

    // ✅ Track để tránh update không cần thiết
    const lastGeneratedRef = useRef<string>(null)

    const handleSetQuery = (props: ClientQueryProps) => {
        // ✅ Tạo stable key để kiểm tra thay đổi
        const dependencyKey = JSON.stringify({
            query: props?.query,
            search: props?.search,
            sort: props?.sort,
            fields: props?.fields,
            isPaginated: props?.isPaginated,
            currentPage: props?.currentPage || currentPage,
            pageSize: props?.pageSize || pageSize,
            cursor: props?.cursor || cursor,
        })

        // ✅ Chỉ generate khi có thay đổi thật sự
        if (lastGeneratedRef.current === dependencyKey) {
            return
        }

        lastGeneratedRef.current = dependencyKey

        const newQuery = generateQueryParams({
            ...defaultQuery,
            ...props,
            currentPage: props?.currentPage || currentPage,
            pageSize,
        })

        setclientQuery((prev) => {
            // ✅ So sánh content thay vì reference để tránh update không cần thiết
            if (JSON.stringify(prev) === JSON.stringify(newQuery)) {
                return prev
            }
            return newQuery
        })
    }

    useEffect(() => {
        handleSetQuery(props as ClientQueryProps)
    }, [
        JSON.stringify(props?.query),
        props?.search,
        JSON.stringify(props?.sort),
        props?.fields,
        props?.isPaginated,
        props?.currentPage,
        props?.pageSize,
        props?.cursor,
        currentPage,
        pageSize,
        cursor,
    ])

    return {
        clientQuery,
        setPage: setCurrentPage,
        setPageSize,
        setCursor,
        setQuery: handleSetQuery,
        generateQueryParams,
    }
}

export default useClientQuery
