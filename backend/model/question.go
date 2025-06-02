package model

type Question struct {
	ID       uint   `gorm:"primaryKey" json:"id"`
	Title    string `json:"title"`
	Content  string `json:"content"`
	Type     string `json:"type"`    // "单选题"、"多选题"、"编程题"
	OptionA  string `json:"optionA"` // A选项内容
	OptionB  string `json:"optionB"` // B选项内容
	OptionC  string `json:"optionC"` // C选项内容
	OptionD  string `json:"optionD"` // D选项内容
	Answer   string `json:"answer"`  // 单选：A，多选：AC，编程题为空
	Language string `json:"language"`
	Creator  string `json:"creator"`
}
