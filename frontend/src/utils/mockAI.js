// Mock AI extraction service
export const mockAIExtraction = async (documents, comparisonType) => {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 2000))

  // Generate mock extraction results
  const comparisons = documents.flatMap(doc => {
    if (comparisonType === 'text') {
      return [
        {
          document: doc.name,
          field: 'Document Title',
          value: doc.name.replace('.pdf', ''),
          type: 'Text',
          confidence: 'High'
        },
        {
          document: doc.name,
          field: 'Document Type',
          value: doc.type,
          type: 'Category',
          confidence: 'High'
        },
        {
          document: doc.name,
          field: 'Page Count',
          value: Math.floor(Math.random() * 20 + 5).toString(),
          type: 'Number',
          confidence: 'High'
        }
      ]
    } else if (comparisonType === 'data') {
      return [
        {
          document: doc.name,
          field: 'Total Amount',
          value: `$${(Math.random() * 10000 + 1000).toFixed(2)}`,
          type: 'Currency',
          confidence: 'High'
        },
        {
          document: doc.name,
          field: 'Date',
          value: doc.uploaded,
          type: 'Date',
          confidence: 'High'
        },
        {
          document: doc.name,
          field: 'Vendor/Entity',
          value: ['Acme Corp', 'TechStart Inc', 'Global Services LLC'][Math.floor(Math.random() * 3)],
          type: 'Text',
          confidence: 'Medium'
        },
        {
          document: doc.name,
          field: 'Status',
          value: ['Approved', 'Pending', 'Completed'][Math.floor(Math.random() * 3)],
          type: 'Category',
          confidence: 'High'
        }
      ]
    } else {
      return [
        {
          document: doc.name,
          field: 'Sentiment',
          value: ['Positive', 'Neutral', 'Negative'][Math.floor(Math.random() * 3)],
          type: 'Category',
          confidence: 'Medium'
        },
        {
          document: doc.name,
          field: 'Key Topics',
          value: ['Finance, Contracts', 'Legal, Compliance', 'Operations, Planning'][Math.floor(Math.random() * 3)],
          type: 'Tags',
          confidence: 'Medium'
        },
        {
          document: doc.name,
          field: 'Complexity Score',
          value: (Math.random() * 10).toFixed(1) + '/10',
          type: 'Score',
          confidence: 'Low'
        }
      ]
    }
  })

  // Generate summary
  const summary = [
    { label: 'Total Extractions', value: comparisons.length.toString() },
    { label: 'High Confidence', value: comparisons.filter(c => c.confidence === 'High').length.toString() },
    { label: 'Medium Confidence', value: comparisons.filter(c => c.confidence === 'Medium').length.toString() },
    { label: 'Low Confidence', value: comparisons.filter(c => c.confidence === 'Low').length.toString() }
  ]

  return {
    documentsAnalyzed: documents.length,
    comparisonType: comparisonType.charAt(0).toUpperCase() + comparisonType.slice(1),
    timestamp: new Date().toISOString(),
    comparisons,
    summary
  }
}
