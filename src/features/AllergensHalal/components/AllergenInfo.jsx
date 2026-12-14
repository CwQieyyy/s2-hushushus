
function AllergenInfo({ information }) {
  if (!information) {
    return (
      <div className="allergen-info">
        <p className="muted">Allergen information not provided.</p>
      </div>
    )
  }

  return (
    <div className="allergen-info">
      <div>
        <strong>Allergens:</strong>

        {information.allergens?.length > 0 ? (
          <ul>
            {information.allergens.map((allergen) => (
              <li key={allergen}>{allergen}</li>
            ))}
          </ul>
        ) : (
          <p className="muted">No allergens listed.</p>
        )}
      </div>

      {information.notes && (
        <p>
          <strong>Additional Notes:</strong> {information.notes}
        </p>
      )}
    </div>
  )
}

export default AllergenInfo
