import type { AppDefinition } from "@/lib/app-definition/types";export const appDefinition: AppDefinition = {
  "runtimeKind": "custom_app",
  "app": {
    "id": "replace_with_real_kylon_app_id",
    "name": "Interviews",
    "description": "Hiring: a week calendar of interviews with a time axis, interviewer and first-pass scores, calibration, candidates and the scoring rubric, switchable between Chinese and English.",
    "version": "1.0.0",
    "baseUrl": "https://replace-with-real-kylon-app-url.invalid"
  },
  "dataViewer": {
    "mode": "required"
  },
  "entities": [
    {
      "id": "interviews",
      "label": "面试",
      "pluralLabel": "面试",
      "description": "One candidate interview: Cal.com booking time, interviewer, Read AI recap, interviewer scores, the agent's first-pass review and calibration.",
      "recordIdField": "id",
      "titleField": "title",
      "table": "interviews",
      "idColumn": "id",
      "createdAtColumn": "created_at",
      "updatedAtColumn": "updated_at",
      "fields": [
        {
          "key": "id",
          "column": "id",
          "label": "ID",
          "type": "text",
          "system": true
        },
        {
          "key": "title",
          "column": "title",
          "label": "面试",
          "type": "text",
          "required": true
        },
        {
          "key": "candidate_id",
          "column": "candidate_id",
          "label": "候选人",
          "type": "relation",
          "config": {
            "relation_entity_id": "candidates",
            "relation_label_field": "name"
          }
        },
        {
          "key": "start_at",
          "column": "start_at",
          "label": "开始时间",
          "type": "date",
          "config": {
            "include_time": true
          }
        },
        {
          "key": "end_at",
          "column": "end_at",
          "label": "结束时间",
          "type": "date",
          "config": {
            "include_time": true
          }
        },
        {
          "key": "status",
          "column": "status",
          "label": "状态",
          "type": "select",
          "config": {
            "options": [
              {
                "id": "scheduled",
                "color": "blue",
                "label": "已约"
              },
              {
                "id": "done",
                "color": "green",
                "label": "已面"
              },
              {
                "id": "no_show",
                "color": "orange",
                "label": "未出席"
              },
              {
                "id": "cancelled",
                "color": "gray",
                "label": "已取消"
              }
            ]
          }
        },
        {
          "key": "interviewer",
          "column": "interviewer",
          "label": "面试官",
          "type": "user",
          "config": {
            "user_source": "workspace"
          }
        },
        {
          "key": "round",
          "column": "round",
          "label": "轮次",
          "type": "select",
          "config": {
            "options": [
              {
                "id": "r1",
                "color": "blue",
                "label": "一面"
              },
              {
                "id": "r2",
                "color": "purple",
                "label": "二面"
              },
              {
                "id": "r3",
                "color": "amber",
                "label": "终面"
              }
            ]
          }
        },
        {
          "key": "meet_url",
          "column": "meet_url",
          "label": "会议链接",
          "type": "url"
        },
        {
          "key": "calendar_url",
          "column": "calendar_url",
          "label": "日历日程",
          "type": "url"
        },
        {
          "key": "prep_notes",
          "column": "prep_notes",
          "label": "面前要问",
          "type": "text"
        },
        {
          "key": "meeting_summary",
          "column": "meeting_summary",
          "label": "会议纪要",
          "type": "text"
        },
        {
          "key": "summary_source_url",
          "column": "summary_source_url",
          "label": "纪要原文",
          "type": "url"
        },
        {
          "key": "score_role_fit",
          "column": "score_role_fit",
          "label": "岗位匹配 (1-5)",
          "type": "number"
        },
        {
          "key": "score_ai_fluency",
          "column": "score_ai_fluency",
          "label": "AI 工具熟练度 (1-5)",
          "type": "number"
        },
        {
          "key": "score_communication",
          "column": "score_communication",
          "label": "沟通表达 (1-5)",
          "type": "number"
        },
        {
          "key": "score_ownership",
          "column": "score_ownership",
          "label": "主动性/执行 (1-5)",
          "type": "number"
        },
        {
          "key": "overall_score",
          "column": "overall_score",
          "label": "总分 (1-5)",
          "type": "number"
        },
        {
          "key": "recommendation",
          "column": "recommendation",
          "label": "结论",
          "type": "select",
          "config": {
            "options": [
              {
                "id": "strong_yes",
                "color": "green",
                "label": "强烈推荐"
              },
              {
                "id": "yes",
                "color": "teal",
                "label": "推荐"
              },
              {
                "id": "hold",
                "color": "amber",
                "label": "待定"
              },
              {
                "id": "no",
                "color": "red",
                "label": "不推荐"
              }
            ]
          }
        },
        {
          "key": "review_notes",
          "column": "review_notes",
          "label": "面试官评语",
          "type": "text"
        },
        {
          "key": "ai_score",
          "column": "ai_score",
          "label": "初评分 (1-5)",
          "type": "number"
        },
        {
          "key": "ai_review",
          "column": "ai_review",
          "label": "Agent 初评",
          "type": "text"
        },
        {
          "key": "ai_role_fit",
          "column": "ai_role_fit",
          "label": "初评·岗位匹配",
          "type": "number"
        },
        {
          "key": "ai_ai_fluency",
          "column": "ai_ai_fluency",
          "label": "初评·AI 工具熟练度",
          "type": "number"
        },
        {
          "key": "ai_communication",
          "column": "ai_communication",
          "label": "初评·沟通表达",
          "type": "number"
        },
        {
          "key": "ai_ownership",
          "column": "ai_ownership",
          "label": "初评·主动性/执行",
          "type": "number"
        },
        {
          "key": "ai_score_original",
          "column": "ai_score_original",
          "label": "初评原始总分",
          "type": "number"
        },
        {
          "key": "rubric_version",
          "column": "rubric_version",
          "label": "评分标准版本",
          "type": "text"
        },
        {
          "key": "calibration_status",
          "column": "calibration_status",
          "label": "校准",
          "type": "select",
          "config": {
            "options": [
              {
                "id": "consistent",
                "color": "green",
                "label": "一致"
              },
              {
                "id": "pending",
                "color": "amber",
                "label": "待校准"
              },
              {
                "id": "answered",
                "color": "blue",
                "label": "已校准"
              },
              {
                "id": "exception",
                "color": "gray",
                "label": "特例"
              }
            ]
          }
        },
        {
          "key": "calibration_cause",
          "column": "calibration_cause",
          "label": "初评偏在哪",
          "type": "select",
          "config": {
            "options": [
              {
                "id": "self_report",
                "color": "orange",
                "label": "把自述当成了可验证的结果"
              },
              {
                "id": "junior_or_dated",
                "color": "amber",
                "label": "没看出经历偏 junior 或过时"
              },
              {
                "id": "blocker",
                "color": "purple",
                "label": "没算地点/时间/签证等卡点"
              },
              {
                "id": "missed_highlight",
                "color": "teal",
                "label": "漏看了亮点，打低了"
              },
              {
                "id": "exception",
                "color": "gray",
                "label": "特例，不改标准"
              },
              {
                "id": "other",
                "color": "gray",
                "label": "其他"
              }
            ]
          }
        },
        {
          "key": "calibration_note",
          "column": "calibration_note",
          "label": "校准说明",
          "type": "text"
        },
        {
          "key": "calibration_thread_url",
          "column": "calibration_thread_url",
          "label": "校准线程",
          "type": "url"
        },
        {
          "key": "calibration_used_in",
          "column": "calibration_used_in",
          "label": "已用于标准版本",
          "type": "text"
        },
        {
          "key": "booking_uid",
          "column": "booking_uid",
          "label": "Cal.com 预约 ID",
          "type": "text"
        },
        {
          "key": "translations",
          "column": "translations",
          "label": "翻译",
          "type": "json",
          "readOnly": true,
          "description": "Machine translations of this record's free text for the App's 中文 / English switch: {hash, at, zh: {field: text}, en: {field: text}}. Written by the App when a page shows rows without a current translation, and by the optional Automation \"Interviews · translate content\" through POST /api/translations; never edit by hand."
        },
        {
          "key": "created_at",
          "column": "created_at",
          "label": "创建",
          "type": "date",
          "system": true
        },
        {
          "key": "updated_at",
          "column": "updated_at",
          "label": "更新",
          "type": "date",
          "system": true
        }
      ],
      "relationships": []
    },
    {
      "id": "candidates",
      "label": "候选人",
      "pluralLabel": "候选人",
      "description": "A job applicant and where they are in the hiring flow.",
      "recordIdField": "id",
      "titleField": "name",
      "table": "candidates",
      "idColumn": "id",
      "createdAtColumn": "created_at",
      "updatedAtColumn": "updated_at",
      "fields": [
        {
          "key": "id",
          "column": "id",
          "label": "ID",
          "type": "text",
          "system": true
        },
        {
          "key": "name",
          "column": "name",
          "label": "姓名",
          "type": "text",
          "required": true
        },
        {
          "key": "stage",
          "column": "stage",
          "label": "阶段",
          "type": "select",
          "config": {
            "options": [
              {
                "id": "new",
                "color": "gray",
                "label": "新申请"
              },
              {
                "id": "invited",
                "color": "blue",
                "label": "已发邀约"
              },
              {
                "id": "scheduled",
                "color": "cyan",
                "label": "已约面"
              },
              {
                "id": "interviewed",
                "color": "purple",
                "label": "已面试"
              },
              {
                "id": "next_round",
                "color": "amber",
                "label": "下一轮"
              },
              {
                "id": "offer",
                "color": "green",
                "label": "Offer"
              },
              {
                "id": "on_hold",
                "color": "orange",
                "label": "待定"
              },
              {
                "id": "not_fit",
                "color": "red",
                "label": "不合适"
              }
            ]
          }
        },
        {
          "key": "role",
          "column": "role",
          "label": "岗位",
          "type": "select",
          "config": {
            "options": [
              {
                "id": "gtm_intern",
                "color": "blue",
                "label": "GTM Engineer / GTM 实习"
              },
              {
                "id": "fde",
                "color": "teal",
                "label": "FDE"
              },
              {
                "id": "fde_intern",
                "color": "cyan",
                "label": "FDE 实习"
              },
              {
                "id": "ai_product",
                "color": "purple",
                "label": "AI 产品"
              },
              {
                "id": "product_ft",
                "color": "pink",
                "label": "产品（社招）"
              },
              {
                "id": "sales",
                "color": "amber",
                "label": "销售"
              },
              {
                "id": "intern_other",
                "color": "gray",
                "label": "其他实习"
              }
            ]
          }
        },
        {
          "key": "email",
          "column": "email",
          "label": "邮箱",
          "type": "text"
        },
        {
          "key": "source",
          "column": "source",
          "label": "来源",
          "type": "select",
          "config": {
            "options": [
              {
                "id": "careers_form",
                "color": "green",
                "label": "官网申请表"
              },
              {
                "id": "email_team",
                "color": "blue",
                "label": "邮件（团队成员）"
              },
              {
                "id": "email_hr",
                "color": "cyan",
                "label": "邮件（招聘邮箱）"
              },
              {
                "id": "referral",
                "color": "purple",
                "label": "内推/转来"
              },
              {
                "id": "booking_page",
                "color": "teal",
                "label": "预约页面"
              },
              {
                "id": "other",
                "color": "gray",
                "label": "其他"
              }
            ]
          }
        },
        {
          "key": "owner",
          "column": "owner",
          "label": "负责人",
          "type": "user",
          "config": {
            "user_source": "workspace"
          }
        },
        {
          "key": "location",
          "column": "location",
          "label": "所在地",
          "type": "text"
        },
        {
          "key": "education",
          "column": "education",
          "label": "学历",
          "type": "text"
        },
        {
          "key": "background",
          "column": "background",
          "label": "背景",
          "type": "text"
        },
        {
          "key": "resume_url",
          "column": "resume_url",
          "label": "简历",
          "type": "url"
        },
        {
          "key": "hiring_thread_url",
          "column": "hiring_thread_url",
          "label": "#hiring 线程",
          "type": "url"
        },
        {
          "key": "notes",
          "column": "notes",
          "label": "备注",
          "type": "text"
        },
        {
          "key": "translations",
          "column": "translations",
          "label": "翻译",
          "type": "json",
          "readOnly": true,
          "description": "Machine translations of this record's free text for the App's 中文 / English switch: {hash, at, zh: {field: text}, en: {field: text}}. Written by the App when a page shows rows without a current translation, and by the optional Automation \"Interviews · translate content\" through POST /api/translations; never edit by hand."
        },
        {
          "key": "created_at",
          "column": "created_at",
          "label": "创建",
          "type": "date",
          "system": true
        },
        {
          "key": "updated_at",
          "column": "updated_at",
          "label": "更新",
          "type": "date",
          "system": true
        }
      ],
      "relationships": []
    },
    {
      "id": "rubric_versions",
      "label": "评分标准",
      "pluralLabel": "评分标准",
      "description": "Versions of the interview rubric; the agent's first-pass review is written against the active one.",
      "recordIdField": "id",
      "titleField": "version",
      "table": "rubric_versions",
      "idColumn": "id",
      "createdAtColumn": "created_at",
      "updatedAtColumn": "updated_at",
      "fields": [
        {
          "key": "id",
          "column": "id",
          "label": "ID",
          "type": "text",
          "system": true
        },
        {
          "key": "version",
          "column": "version",
          "label": "版本",
          "type": "text",
          "required": true
        },
        {
          "key": "status",
          "column": "status",
          "label": "状态",
          "type": "select",
          "config": {
            "options": [
              {
                "id": "draft",
                "color": "amber",
                "label": "待批"
              },
              {
                "id": "active",
                "color": "green",
                "label": "在用"
              },
              {
                "id": "retired",
                "color": "gray",
                "label": "已停用"
              }
            ]
          }
        },
        {
          "key": "rubric",
          "column": "rubric",
          "label": "评分标准",
          "type": "text"
        },
        {
          "key": "change_reason",
          "column": "change_reason",
          "label": "为什么改",
          "type": "text"
        },
        {
          "key": "calibrations_used",
          "column": "calibrations_used",
          "label": "依据的校准",
          "type": "text"
        },
        {
          "key": "approved_by",
          "column": "approved_by",
          "label": "批准人",
          "type": "user",
          "config": {
            "user_source": "workspace"
          }
        },
        {
          "key": "approved_at",
          "column": "approved_at",
          "label": "批准时间",
          "type": "date",
          "config": {
            "include_time": true
          }
        },
        {
          "key": "agreement",
          "column": "agreement",
          "label": "面试官和初评一致率",
          "type": "text"
        },
        {
          "key": "translations",
          "column": "translations",
          "label": "翻译",
          "type": "json",
          "readOnly": true,
          "description": "Machine translations of this record's free text for the App's 中文 / English switch: {hash, at, zh: {field: text}, en: {field: text}}. Written by the App when a page shows rows without a current translation, and by the optional Automation \"Interviews · translate content\" through POST /api/translations; never edit by hand."
        },
        {
          "key": "created_at",
          "column": "created_at",
          "label": "创建",
          "type": "date",
          "system": true
        },
        {
          "key": "updated_at",
          "column": "updated_at",
          "label": "更新",
          "type": "date",
          "system": true
        }
      ],
      "relationships": []
    }
  ],
  "openapi": {
    "tags": [
      {
        "name": "Interviews"
      },
      {
        "name": "Translations"
      }
    ],
    "schemas": {
      "Error": {
        "type": "object",
        "properties": {
          "error": {
            "type": "string"
          }
        },
        "required": [
          "error"
        ]
      },
      "Interview": {
        "type": "object",
        "description": "Interview with camelCase fields (startAt, endAt, status, round, interviewer, overallScore, aiScore, aiReview, meetingSummary, calibrationStatus, translations, ...) plus candidateName and candidateRole from the linked candidate.",
        "additionalProperties": true
      },
      "Candidate": {
        "type": "object",
        "description": "Candidate with camelCase fields; the detail response adds `interviews`.",
        "additionalProperties": true
      },
      "RubricVersion": {
        "type": "object",
        "additionalProperties": true
      },
      "PendingTranslation": {
        "type": "object",
        "properties": {
          "entity": {
            "type": "string",
            "enum": [
              "interviews",
              "candidates",
              "rubric_versions"
            ]
          },
          "id": {
            "type": "string"
          },
          "hash": {
            "type": "string"
          },
          "fields": {
            "type": "object",
            "additionalProperties": {
              "type": "string"
            }
          }
        },
        "required": [
          "entity",
          "id",
          "hash",
          "fields"
        ]
      },
      "TranslationWrite": {
        "type": "object",
        "properties": {
          "entity": {
            "type": "string",
            "enum": [
              "interviews",
              "candidates",
              "rubric_versions"
            ]
          },
          "id": {
            "type": "string"
          },
          "hash": {
            "type": "string",
            "description": "The hash returned by /api/translations/pending for this row."
          },
          "zh": {
            "type": "object",
            "additionalProperties": {
              "type": "string"
            }
          },
          "en": {
            "type": "object",
            "additionalProperties": {
              "type": "string"
            }
          }
        },
        "required": [
          "entity",
          "id",
          "hash",
          "zh",
          "en"
        ]
      }
    },
    "paths": {
      "/api/interviews": {
        "get": {
          "tags": [
            "Interviews"
          ],
          "summary": "List interviews",
          "description": "Interviews newest first (max 2000), joined with candidate name and role. Optional from/to (ISO timestamps) keep interviews overlapping that window; the calendar uses them. Read-only.",
          "parameters": [
            {
              "name": "from",
              "in": "query",
              "required": false,
              "schema": {
                "type": "string",
                "format": "date-time"
              }
            },
            {
              "name": "to",
              "in": "query",
              "required": false,
              "schema": {
                "type": "string",
                "format": "date-time"
              }
            }
          ],
          "responses": {
            "200": {
              "description": "Interviews",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "object",
                    "properties": {
                      "entity_id": {
                        "type": "string"
                      },
                      "interviews": {
                        "type": "array",
                        "items": {
                          "$ref": "#/components/schemas/Interview"
                        }
                      }
                    }
                  }
                }
              }
            },
            "400": {
              "description": "Error",
              "content": {
                "application/json": {
                  "schema": {
                    "$ref": "#/components/schemas/Error"
                  }
                }
              }
            },
            "503": {
              "description": "Error",
              "content": {
                "application/json": {
                  "schema": {
                    "$ref": "#/components/schemas/Error"
                  }
                }
              }
            }
          }
        }
      },
      "/api/interviews/{interviewId}": {
        "get": {
          "tags": [
            "Interviews"
          ],
          "summary": "Get one interview",
          "description": "One interview with all scores, the first-pass review, recap, calibration and translations.",
          "parameters": [
            {
              "name": "interviewId",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ],
          "responses": {
            "200": {
              "description": "Interview",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "object",
                    "properties": {
                      "interview": {
                        "$ref": "#/components/schemas/Interview"
                      }
                    }
                  }
                }
              }
            },
            "404": {
              "description": "Error",
              "content": {
                "application/json": {
                  "schema": {
                    "$ref": "#/components/schemas/Error"
                  }
                }
              }
            }
          }
        },
        "patch": {
          "tags": [
            "Interviews"
          ],
          "summary": "Update interviewer fields",
          "description": "Updates only interviewer-owned fields: status, round, interviewer, prep_notes, score_role_fit, score_ai_fluency, score_communication, score_ownership, overall_score (numbers 1-5), recommendation, review_notes. Keys may be field ids or camelCase. Goes through Kylon's record API, so record-change Automations fire. Other fields are rejected with 400. Idempotent for the same values.",
          "parameters": [
            {
              "name": "interviewId",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ],
          "requestBody": {
            "required": true,
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "data": {
                      "type": "object",
                      "additionalProperties": true
                    }
                  },
                  "required": [
                    "data"
                  ]
                }
              }
            }
          },
          "responses": {
            "200": {
              "description": "Updated interview",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "object",
                    "properties": {
                      "interview": {
                        "$ref": "#/components/schemas/Interview"
                      }
                    }
                  }
                }
              }
            },
            "400": {
              "description": "Error",
              "content": {
                "application/json": {
                  "schema": {
                    "$ref": "#/components/schemas/Error"
                  }
                }
              }
            },
            "404": {
              "description": "Error",
              "content": {
                "application/json": {
                  "schema": {
                    "$ref": "#/components/schemas/Error"
                  }
                }
              }
            },
            "502": {
              "description": "Error",
              "content": {
                "application/json": {
                  "schema": {
                    "$ref": "#/components/schemas/Error"
                  }
                }
              }
            }
          }
        }
      },
      "/api/candidates": {
        "get": {
          "tags": [
            "Interviews"
          ],
          "summary": "List candidates",
          "description": "Candidates newest first (max 2000). Read-only.",
          "responses": {
            "200": {
              "description": "Candidates",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "object",
                    "properties": {
                      "candidates": {
                        "type": "array",
                        "items": {
                          "$ref": "#/components/schemas/Candidate"
                        }
                      }
                    }
                  }
                }
              }
            },
            "503": {
              "description": "Error",
              "content": {
                "application/json": {
                  "schema": {
                    "$ref": "#/components/schemas/Error"
                  }
                }
              }
            }
          }
        }
      },
      "/api/candidates/{candidateId}": {
        "get": {
          "tags": [
            "Interviews"
          ],
          "summary": "Get one candidate",
          "description": "One candidate with their interviews.",
          "parameters": [
            {
              "name": "candidateId",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ],
          "responses": {
            "200": {
              "description": "Candidate",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "object",
                    "properties": {
                      "candidate": {
                        "$ref": "#/components/schemas/Candidate"
                      }
                    }
                  }
                }
              }
            },
            "404": {
              "description": "Error",
              "content": {
                "application/json": {
                  "schema": {
                    "$ref": "#/components/schemas/Error"
                  }
                }
              }
            }
          }
        },
        "patch": {
          "tags": [
            "Interviews"
          ],
          "summary": "Update candidate stage, owner or notes",
          "description": "Updates stage, owner or notes only, through Kylon's record API. Other fields are rejected with 400.",
          "parameters": [
            {
              "name": "candidateId",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ],
          "requestBody": {
            "required": true,
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "data": {
                      "type": "object",
                      "additionalProperties": true
                    }
                  },
                  "required": [
                    "data"
                  ]
                }
              }
            }
          },
          "responses": {
            "200": {
              "description": "Updated candidate",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "object",
                    "properties": {
                      "candidate": {
                        "$ref": "#/components/schemas/Candidate"
                      }
                    }
                  }
                }
              }
            },
            "400": {
              "description": "Error",
              "content": {
                "application/json": {
                  "schema": {
                    "$ref": "#/components/schemas/Error"
                  }
                }
              }
            },
            "404": {
              "description": "Error",
              "content": {
                "application/json": {
                  "schema": {
                    "$ref": "#/components/schemas/Error"
                  }
                }
              }
            },
            "502": {
              "description": "Error",
              "content": {
                "application/json": {
                  "schema": {
                    "$ref": "#/components/schemas/Error"
                  }
                }
              }
            }
          }
        }
      },
      "/api/rubric-versions": {
        "get": {
          "tags": [
            "Interviews"
          ],
          "summary": "List rubric versions",
          "description": "Active version first, then drafts awaiting approval, then retired. Read-only.",
          "responses": {
            "200": {
              "description": "Rubric versions",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "object",
                    "properties": {
                      "rubric_versions": {
                        "type": "array",
                        "items": {
                          "$ref": "#/components/schemas/RubricVersion"
                        }
                      }
                    }
                  }
                }
              }
            },
            "503": {
              "description": "Error",
              "content": {
                "application/json": {
                  "schema": {
                    "$ref": "#/components/schemas/Error"
                  }
                }
              }
            }
          }
        }
      },
      "/api/translations/pending": {
        "get": {
          "tags": [
            "Translations"
          ],
          "summary": "Rows whose text needs translating",
          "description": "Interviews, candidates and rubric versions whose free text changed since their last translation (or never translated), newest first. Each item carries the non-empty source fields and the hash to send back. Read-only; `remaining` counts rows beyond `limit`.",
          "parameters": [
            {
              "name": "limit",
              "in": "query",
              "required": false,
              "schema": {
                "type": "integer",
                "minimum": 1,
                "maximum": 100,
                "default": 20
              }
            }
          ],
          "responses": {
            "200": {
              "description": "Pending rows",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "object",
                    "properties": {
                      "items": {
                        "type": "array",
                        "items": {
                          "$ref": "#/components/schemas/PendingTranslation"
                        }
                      },
                      "remaining": {
                        "type": "integer"
                      }
                    }
                  }
                }
              }
            },
            "400": {
              "description": "Error",
              "content": {
                "application/json": {
                  "schema": {
                    "$ref": "#/components/schemas/Error"
                  }
                }
              }
            }
          }
        }
      },
      "/api/translations": {
        "post": {
          "tags": [
            "Translations"
          ],
          "summary": "Save translations",
          "description": "Saves zh and en text per field for up to 100 rows. A row is written only if its text still matches `hash` (status written); otherwise it is skipped as stale and will show up in pending again. Writes the derived `translations` column directly, so it never wakes record-change Automations. Safe to repeat.",
          "requestBody": {
            "required": true,
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "items": {
                      "type": "array",
                      "items": {
                        "$ref": "#/components/schemas/TranslationWrite"
                      },
                      "minItems": 1,
                      "maxItems": 100
                    }
                  },
                  "required": [
                    "items"
                  ]
                }
              }
            }
          },
          "responses": {
            "200": {
              "description": "Per-row results",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "object",
                    "properties": {
                      "written": {
                        "type": "integer"
                      },
                      "results": {
                        "type": "array",
                        "items": {
                          "type": "object",
                          "properties": {
                            "entity": {
                              "type": "string"
                            },
                            "id": {
                              "type": "string"
                            },
                            "status": {
                              "type": "string",
                              "enum": [
                                "written",
                                "stale",
                                "not_found"
                              ]
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
            },
            "400": {
              "description": "Error",
              "content": {
                "application/json": {
                  "schema": {
                    "$ref": "#/components/schemas/Error"
                  }
                }
              }
            }
          }
        }
      }
    }
  }
};
