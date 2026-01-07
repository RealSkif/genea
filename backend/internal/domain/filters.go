package domain

import (
	"time"

	"github.com/google/uuid"
)

type SortOptions struct {
	Field string
	Order string // "asc" or "desc"
}

type VillageFilter struct {
	Name           *string
	HasCoordinates *bool
}

type DocumentFilter struct {
	Title    *string
	Type     *string
	DateFrom *time.Time
	DateTo   *time.Time
}

type HouseholdFilter struct {
	Number    *string
	VillageID *uuid.UUID
}

type PersonFilter struct {
	FirstName    *string
	LastName     *string
	Gender       *string
	BirthYearFrom *int
	BirthYearTo  *int
}

