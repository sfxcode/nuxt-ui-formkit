// Demo endpoint for the upload-with-progress example. Drains the request body
// slowly so the browser's upload progress is observable even on localhost, and
// rejects files whose name contains "fail" to show the error state.
export default defineEventHandler(async (event) => {
  const parts = await readMultipartFormData(event)
  const file = parts?.find(p => p.name === 'file')
  await new Promise(resolve => setTimeout(resolve, 1500))
  if (!file || file.filename?.includes('fail'))
    throw createError({ statusCode: 422, statusMessage: 'Rejected by server' })
  return { name: file.filename, bytes: file.data.length }
})
