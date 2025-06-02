package router

import (
	"backend/controller"
	"github.com/gin-gonic/gin"
)

func RegisterRoutes(r *gin.Engine) {
	q := r.Group("/api/questions")
	{
		q.GET("", controller.ListQuestions)
		q.POST("", controller.CreateQuestion)
		q.PUT("/:id", controller.UpdateQuestion)
		q.DELETE("/:id", controller.DeleteQuestion)
		q.POST("/ai-generate", controller.AIGenerateQuestion)
	}
}
