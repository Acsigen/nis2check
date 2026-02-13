package validation

import (
	"encoding/json"
	"fmt"
)

// Template validation constants - Finding #4
const (
	MaxTitleLength       = 500
	MaxDescriptionLength = 2000
	MaxSections          = 100
	MaxSubsections       = 200
	MaxTasks             = 10000
)

type Task struct {
	Title       string `json:"title"`
	Description string `json:"description"`
}

type Subsection struct {
	SubsectionTitle string `json:"subsection_title"`
	Tasks           []Task `json:"tasks"`
}

type Section struct {
	SectionTitle string       `json:"section_title"`
	Subsections  []Subsection `json:"subsections"`
}

// ValidateTemplate validates the audit template JSON structure and enforces limits.
func ValidateTemplate(data []byte) error {
	var sections []Section
	if err := json.Unmarshal(data, &sections); err != nil {
		return fmt.Errorf("invalid JSON structure: %w", err)
	}

	if len(sections) == 0 {
		return fmt.Errorf("template must contain at least one section")
	}
	if len(sections) > MaxSections {
		return fmt.Errorf("template exceeds maximum sections limit (%d)", MaxSections)
	}

	subsectionCount := 0
	taskCount := 0

	for i, section := range sections {
		if section.SectionTitle == "" {
			return fmt.Errorf("section %d: section_title is required", i)
		}
		if len(section.SectionTitle) > MaxTitleLength {
			return fmt.Errorf("section %d: section_title exceeds max length (%d chars)", i, MaxTitleLength)
		}
		if len(section.Subsections) == 0 {
			return fmt.Errorf("section %d: must contain at least one subsection", i)
		}

		subsectionCount += len(section.Subsections)

		for j, subsection := range section.Subsections {
			if subsection.SubsectionTitle == "" {
				return fmt.Errorf("section %d, subsection %d: subsection_title is required", i, j)
			}
			if len(subsection.SubsectionTitle) > MaxTitleLength {
				return fmt.Errorf("section %d, subsection %d: subsection_title exceeds max length (%d chars)", i, j, MaxTitleLength)
			}
			if len(subsection.Tasks) == 0 {
				return fmt.Errorf("section %d, subsection %d: must contain at least one task", i, j)
			}

			taskCount += len(subsection.Tasks)

			for k, task := range subsection.Tasks {
				if task.Title == "" {
					return fmt.Errorf("section %d, subsection %d, task %d: title is required", i, j, k)
				}
				if len(task.Title) > MaxTitleLength {
					return fmt.Errorf("section %d, subsection %d, task %d: title exceeds max length (%d chars)", i, j, k, MaxTitleLength)
				}
				if task.Description == "" {
					return fmt.Errorf("section %d, subsection %d, task %d: description is required", i, j, k)
				}
				if len(task.Description) > MaxDescriptionLength {
					return fmt.Errorf("section %d, subsection %d, task %d: description exceeds max length (%d chars)", i, j, k, MaxDescriptionLength)
				}
			}
		}
	}

	if subsectionCount > MaxSubsections {
		return fmt.Errorf("template exceeds maximum subsections limit (%d)", MaxSubsections)
	}
	if taskCount > MaxTasks {
		return fmt.Errorf("template exceeds maximum tasks limit (%d)", MaxTasks)
	}

	return nil
}
