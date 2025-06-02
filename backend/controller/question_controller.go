package controller

import (
	"backend/common"
	"backend/config"
	"backend/model"
	"context"
	"encoding/json"
	"fmt"
	"github.com/gin-gonic/gin"
	"github.com/openai/openai-go"
	"github.com/openai/openai-go/option"
	"math/rand"
	"os"
	"strconv"
	"time"
)

func ListQuestions(c *gin.Context) {
	var questions []model.Question
	typeFilter := c.Query("type")
	keyword := c.Query("keyword")
	page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
	pageSize, _ := strconv.Atoi(c.DefaultQuery("pageSize", "10"))

	db := config.DB
	query := db.Model(&model.Question{})

	if typeFilter != "" {
		query = query.Where("type = ?", typeFilter)
	}
	if keyword != "" {
		query = query.Where("title LIKE ?", "%"+keyword+"%")
	}

	var total int64
	query.Count(&total)

	err := query.Offset((page - 1) * pageSize).Limit(pageSize).Find(&questions).Error // ✅ 分页查询
	if err != nil {
		common.Error(c, "查询失败")
		return
	}

	common.Success(c, gin.H{
		"list":  questions,
		"total": total,
	})
}

func CreateQuestion(c *gin.Context) {
	var q model.Question
	if err := c.ShouldBindJSON(&q); err != nil {
		common.Error(c, "参数错误")
		return
	}

	// 字段清洗
	if q.Type == "编程题" {
		q.OptionA, q.OptionB, q.OptionC, q.OptionD, q.Answer = "", "", "", "", ""
	} else {
	}

	if err := config.DB.Create(&q).Error; err != nil {
		common.Error(c, "创建失败："+err.Error())
		return
	}
	common.Success(c, q)
}

func UpdateQuestion(c *gin.Context) {
	id := c.Param("id")

	var existing model.Question
	if err := config.DB.First(&existing, id).Error; err != nil {
		common.Error(c, "题目不存在")
		return
	}

	var req model.Question
	if err := c.ShouldBindJSON(&req); err != nil {
		common.Error(c, "参数错误")
		return
	}

	existing.Title = req.Title
	existing.Content = req.Content
	existing.Type = req.Type
	existing.OptionA = req.OptionA
	existing.OptionB = req.OptionB
	existing.OptionC = req.OptionC
	existing.OptionD = req.OptionD
	existing.Answer = req.Answer
	existing.Language = req.Language
	existing.Creator = req.Creator

	if existing.Type == "编程题" {
		existing.OptionA, existing.OptionB, existing.OptionC, existing.OptionD, existing.Answer = "", "", "", "", ""
	}

	if err := config.DB.Save(&existing).Error; err != nil {
		common.Error(c, "更新失败")
		return
	}
	common.Success(c, existing)
}

func DeleteQuestion(c *gin.Context) {
	id := c.Param("id")

	var question model.Question
	if err := config.DB.First(&question, id).Error; err != nil {
		common.Error(c, "题目不存在")
		return
	}

	if err := config.DB.Delete(&question).Error; err != nil {
		common.Error(c, "删除失败")
		return
	}

	common.Success(c, gin.H{"msg": "删除成功"})
}

func AIGenerateQuestion(c *gin.Context) {
	client := openai.NewClient(
		option.WithAPIKey(os.Getenv("DASHSCOPE_API_KEY")),
		option.WithBaseURL("https://dashscope.aliyuncs.com/compatible-mode/v1/"),
	)

	var req struct {
		Type     string `json:"type"`
		Language string `json:"language"`
		Count    int    `json:"count"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		common.Error(c, "参数解析失败："+err.Error())
		return
	}

	var questions []model.Question

	// 随机生成难度
	difficulties := []string{"简单", "中等", "困难"}

	questionDirections := []string{"语法", "数据类型", "高级性质"}

	for i := 0; i < req.Count; i++ {
		rand.Seed(time.Now().UnixNano())
		difficulty := difficulties[rand.Intn(len(difficulties))]
		direction := questionDirections[rand.Intn(len(questionDirections))]

		var prompt string
		if req.Type == "编程题" {
			prompt = fmt.Sprintf(`请以“%s语言基础”为主题，生成一道编程题，要求具有挑战性（类似力扣或牛客），输出 JSON 格式如下：
{
  "title": "题干",
  "content": "题目说明",
  "type": "编程题",
  "language": "%s",
  "difficulty": "%s", // 难度：%s
  "requirement": "具体的编程要求，类似力扣或牛客",
}
请仅输出上述 JSON 格式的内容，禁止添加任何其他内容。`, req.Language, req.Language, difficulty, difficulty)
		} else {
			prompt = fmt.Sprintf(`请以“%s语言基础”为主题，生成一道%s，方向为“%s”，输出 JSON 格式如下：
{
  "title": "题干",
  "content": "题目说明",
  "type": "%s",
  "language": "%s",
  "optionA": "选项A内容",
  "optionB": "选项B内容",
  "optionC": "选项C内容",
  "optionD": "选项D内容",
  "answer": "A",
  "difficulty": "%s" // 难度：%s
}
请仅输出上述 JSON 格式的内容，禁止添加任何其他内容。`, req.Language, req.Type, direction, req.Type, req.Language, difficulty, difficulty)
		}

		resp, err := client.Chat.Completions.New(context.TODO(), openai.ChatCompletionNewParams{
			Model: openai.F("qwen-plus"),
			Messages: openai.F([]openai.ChatCompletionMessageParamUnion{
				openai.UserMessage(prompt),
			}),
		})
		if err != nil {
			common.Error(c, "AI生成失败："+err.Error())
			return
		}

		content := resp.Choices[0].Message.Content
		fmt.Println("[AI生成] 返回内容：", content)

		var aiData model.Question
		if err := json.Unmarshal([]byte(content), &aiData); err != nil {
			common.Error(c, "AI返回格式错误，解析失败")
			return
		}

		if aiData.Type == "编程题" {
			aiData.OptionA, aiData.OptionB, aiData.OptionC, aiData.OptionD, aiData.Answer = "", "", "", "", ""
		}

		aiData.Creator = "AI"

		questions = append(questions, aiData)
	}

	common.Success(c, questions)
}
