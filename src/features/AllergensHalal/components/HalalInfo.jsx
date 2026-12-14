function HalalInfo({ status }) {
  const halalLabels = {
    certified: 'Halal Certified',
    vendor_declared: 'Vendor Declared Halal',
    not_specified: 'Halal Status Not Specified',
    non_halal: 'Non-Halal',
  }

  const label = halalLabels[status] || halalLabels.not_specified

  return (
    <span className={`halal-status halal-${status || 'not_specified'}`}>
      {label}
    </span>
  )
}

export default HalalInfo