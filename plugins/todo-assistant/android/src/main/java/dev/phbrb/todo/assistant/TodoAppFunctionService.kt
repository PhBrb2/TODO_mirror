package dev.phbrb.todo.assistant

import android.os.Build
import androidx.annotation.RequiresApi
import androidx.appfunctions.AppFunctionAppUnknownException
import androidx.appfunctions.AppFunctionDeclaration
import androidx.appfunctions.AppFunctionElementNotFoundException
import androidx.appfunctions.AppFunctionInvalidArgumentException
import androidx.appfunctions.AppFunctionSerializable
import androidx.appfunctions.AppFunctionService
import androidx.appfunctions.AppFunctionServiceEntryPoint
import androidx.appfunctions.AppFunctionStringValueConstraint
import org.json.JSONArray
import org.json.JSONObject
import java.time.Instant
import java.time.LocalDateTime
import java.time.ZoneId

/**
 * The functions AI assistants can call. The KDoc is what the assistant reads to
 * decide when and how to call them; the logic is in docs/game-assistant.js.
 */
@RequiresApi(Build.VERSION_CODES.BAKLAVA)
@AppFunctionServiceEntryPoint(
    serviceName = "TodoAppFunctionService",
    appFunctionXmlFileName = "todo_app_function_service",
)
abstract class BaseTodoAppFunctionService : AppFunctionService() {

    /**
     * Lists all open tasks with their open subtasks, most relevant first. Call this to find the task the user is talking about, for example when they say what they just did ("I vacuumed the flat"), and compare by meaning, not by exact words.
     *
     * @return The open tasks. Empty if everything is done.
     */
    @AppFunctionDeclaration(isDescribedByKDoc = true)
    suspend fun listOpenTasks(): List<TodoTask> =
        run("listOpenTasks").getJSONArray("tasks").objects().map { it.toTask() }

    /**
     * Lists the tasks the user has already completed, latest first, at most 50. Use it for questions such as "Did I water the plants today?" or to find a completed task that repeats.
     *
     * @return The completed tasks. Repeating tasks that are open again are in listOpenTasks instead.
     */
    @AppFunctionDeclaration(isDescribedByKDoc = true)
    suspend fun listCompletedTasks(): List<TodoCompletedTask> =
        run("listCompletedTasks").getJSONArray("tasks").objects().map {
            TodoCompletedTask(
                id = it.getLong("id"),
                title = it.getString("title"),
                completedAt = it.timeOrNull("completedAt"),
                opensAgainAt = it.timeOrNull("opensAgainAt"),
            )
        }

    /**
     * Gets everything about one task, open or completed. Use it for questions about a specific task, such as when it is due, how long its streak is, until when the streak is safe, when it comes back or which steps are left.
     *
     * @param id The id of the task or of one of its subtasks, from listOpenTasks or listCompletedTasks.
     * @return The task and its status.
     */
    @AppFunctionDeclaration(isDescribedByKDoc = true)
    suspend fun getTaskDetails(id: Long): TaskDetails {
        val result = run("getTaskDetails", JSONObject().put("id", id))
        return TaskDetails(
            task = result.getJSONObject("task").toTask(),
            completedAt = result.timeOrNull("completedAt"),
            opensAgainAt = result.timeOrNull("opensAgainAt"),
            completedSubtasks = result.getJSONArray("completedSubtasks").strings(),
            streakFreezes = result.getInt("streakFreezes"),
        )
    }

    /**
     * Suggests what the user could work on next, best suggestion first. It considers deadlines, streaks, importance and difficulty, and leaves out tasks that wait for another task. Mention deadlines that are close and streaks that end soon. Use it when the user asks what they could or should do. To match a wish such as "something easy" or "something fun" that no suggestion fits, look through listOpenTasks.
     *
     * @return The suggested tasks, each with the reasons for it.
     */
    @AppFunctionDeclaration(isDescribedByKDoc = true)
    suspend fun suggestTasks(): List<TaskSuggestion> =
        run("suggestTasks").getJSONArray("tasks").objects().map {
            TaskSuggestion(task = it.getJSONObject("task").toTask(), reasons = it.getJSONArray("reasons").strings())
        }

    /**
     * Completes a task or a subtask and pays out its reward. Call it only when it is clear which one the user means. If several open tasks could fit what the user said, ask the user which one it was before calling this.
     *
     * @param id The id of the task or subtask, from listOpenTasks or suggestTasks. Completing a task also completes its subtasks.
     * @return What was completed, and the reward.
     */
    @AppFunctionDeclaration(isDescribedByKDoc = true)
    suspend fun completeTask(id: Long): CompletedTask {
        val result = run("completeTask", JSONObject().put("id", id))
        return CompletedTask(
            title = result.getString("title"),
            coins = result.getInt("coins"),
            gems = result.getInt("gems"),
            xp = result.getInt("xp"),
            parentCompleted = result.getBoolean("parentCompleted"),
        )
    }

    /**
     * Creates a new task. Only the title is needed; leave out everything the user did not mention instead of asking for it.
     *
     * @param title What to do, in the user's language, at most 80 characters. Example: "Water the plants".
     * @param deadline When the task is due, in the user's local time. For a repeating task it sets the time of day, and for a weekly one also the weekday. Monthly tasks are always due on the first day of the month.
     * @param difficulty How much effort the task is: "too_easy", "easy", "medium" or "hard". Default: "easy".
     * @param importance From 0 (unimportant) to 10 (very important). Default: 3.
     * @param repeat How often the task comes back after it was completed: "none", "daily", "weekly" or "monthly". Default: "none".
     * @param group The name of an existing group to put the task in. Leave it out unless the user names a group.
     * @param fun True for something the user does for fun rather than as a duty. Fun tasks have no deadline and do not repeat.
     * @return The created task.
     */
    @AppFunctionDeclaration(isDescribedByKDoc = true)
    suspend fun createTask(
        title: String,
        deadline: LocalDateTime? = null,
        @AppFunctionStringValueConstraint(enumValues = ["too_easy", "easy", "medium", "hard"])
        difficulty: String? = null,
        importance: Int? = null,
        @AppFunctionStringValueConstraint(enumValues = ["none", "daily", "weekly", "monthly"])
        repeat: String? = null,
        group: String? = null,
        `fun`: Boolean? = null,
    ): TodoTask {
        // JSONObject leaves out keys whose value is null.
        val args = JSONObject()
            .put("title", title)
            .put("deadline", deadline?.toMillis())
            .put("difficulty", difficulty)
            .put("importance", importance)
            .put("repeat", repeat)
            .put("group", group)
            .put("fun", `fun`)
        return run("createTask", args).toTask()
    }

    /**
     * Changes an existing task, for example to move its deadline or make it more important. Only pass what should change. If it is not clear which task the user means, ask before calling this.
     *
     * @param id The id of the task, from listOpenTasks. Subtasks can not be changed.
     * @param title The new title, at most 80 characters.
     * @param deadline The new deadline, in the user's local time. For a daily task it changes the time of day and for a weekly task also the weekday, from now on and not only once.
     * @param removeDeadline True to remove the deadline.
     * @param difficulty The new effort: "too_easy", "easy", "medium" or "hard".
     * @param importance The new importance, from 0 (unimportant) to 10 (very important).
     * @param repeat How often the task comes back from now on: "none", "daily", "weekly" or "monthly". Changing it resets the streak of the task.
     * @param group The name of an existing group to move the task to.
     * @param removeFromGroup True to take the task out of its group.
     * @return The changed task. Tell the user the new deadline if it was changed.
     */
    @AppFunctionDeclaration(isDescribedByKDoc = true)
    suspend fun updateTask(
        id: Long,
        title: String? = null,
        deadline: LocalDateTime? = null,
        removeDeadline: Boolean? = null,
        @AppFunctionStringValueConstraint(enumValues = ["too_easy", "easy", "medium", "hard"])
        difficulty: String? = null,
        importance: Int? = null,
        @AppFunctionStringValueConstraint(enumValues = ["none", "daily", "weekly", "monthly"])
        repeat: String? = null,
        group: String? = null,
        removeFromGroup: Boolean? = null,
    ): TodoTask {
        val args = JSONObject()
            .put("id", id)
            .put("title", title)
            .put("deadline", deadline?.toMillis())
            .put("removeDeadline", removeDeadline)
            .put("difficulty", difficulty)
            .put("importance", importance)
            .put("repeat", repeat)
            .put("group", group)
            .put("removeFromGroup", removeFromGroup)
        return run("updateTask", args).toTask()
    }

    /**
     * Undoes the last thing done through completeTask, createTask or updateTask, for example when the user says "no, not that one". A completed task is opened again and its reward taken back, a created task is moved to the bin, and a changed task gets its old values back. Call it again to undo the action before that, up to 10. It does not undo what the user did in the app.
     *
     * @return What was undone. Tell the user.
     */
    @AppFunctionDeclaration(isDescribedByKDoc = true)
    suspend fun undoLastAction(): UndoneAction {
        val result = run("undoLastAction")
        return UndoneAction(action = result.getString("action"), title = result.getString("title"))
    }

    private suspend fun run(name: String, args: JSONObject = JSONObject()): JSONObject {
        val result = try {
            AssistantRunner.run(applicationContext, name, args)
        } catch (e: AssistantRunner.UnavailableException) {
            throw AppFunctionAppUnknownException(e.message)
        }
        if (!result.has("error")) return result
        val message = result.getString("message")
        throw when (result.getString("error")) {
            "not_found" -> AppFunctionElementNotFoundException(message)
            else -> AppFunctionInvalidArgumentException(message)
        }
    }
}

private fun JSONArray.objects(): List<JSONObject> = (0 until length()).map { getJSONObject(it) }

private fun JSONArray.strings(): List<String> = (0 until length()).map { getString(it) }

private fun LocalDateTime.toMillis(): Long = atZone(ZoneId.systemDefault()).toInstant().toEpochMilli()

private fun JSONObject.timeOrNull(key: String): LocalDateTime? =
    if (isNull(key)) null else LocalDateTime.ofInstant(Instant.ofEpochMilli(getLong(key)), ZoneId.systemDefault())

private fun JSONObject.stringOrNull(key: String): String? = if (isNull(key)) null else getString(key)

private fun JSONObject.toTask() = TodoTask(
    id = getLong("id"),
    title = getString("title"),
    group = stringOrNull("group"),
    difficulty = stringOrNull("difficulty"),
    importance = getInt("importance"),
    isFun = getBoolean("fun"),
    repeat = getString("repeat"),
    deadline = timeOrNull("deadline"),
    streak = getInt("streak"),
    streakEndsAt = timeOrNull("streakEndsAt"),
    blockedBy = stringOrNull("blockedBy"),
    subtasks = getJSONArray("subtasks").objects().map { TodoSubtask(it.getLong("id"), it.getString("title")) },
)

/** A task. */
@AppFunctionSerializable(isDescribedByKDoc = true)
data class TodoTask(
    /** The id to complete the task with. Do not read it out to the user. */
    val id: Long,
    /** What the user has to do. */
    val title: String,
    /** The name of the group the task belongs to, if any. */
    val group: String?,
    /** The effort: "too_easy", "easy", "medium" or "hard". */
    val difficulty: String?,
    /** From 0 (unimportant) to 10 (very important). */
    val importance: Int,
    /** Whether the user does this for fun rather than as a duty. */
    val isFun: Boolean,
    /** How often the task comes back: "none", "daily", "weekly", "monthly", "custom" or "manual" (when the user enables it again). */
    val repeat: String,
    /** When the task is due, in the user's local time. */
    val deadline: LocalDateTime?,
    /** How many times in a row the user completed this repeating task in time. 0 if there is no streak. */
    val streak: Int,
    /** When the streak is lost if the task is not completed again before then, in the user's local time. Null without a streak. */
    val streakEndsAt: LocalDateTime?,
    /** The title of the task that has to be completed before this one, if any. */
    val blockedBy: String?,
    /** The steps of the task that are still open. */
    val subtasks: List<TodoSubtask>,
)

/** An open step of a task. */
@AppFunctionSerializable(isDescribedByKDoc = true)
data class TodoSubtask(
    /** The id to complete the subtask with. Do not read it out to the user. */
    val id: Long,
    /** What the user has to do. */
    val title: String,
)

/** A task the user has completed. */
@AppFunctionSerializable(isDescribedByKDoc = true)
data class TodoCompletedTask(
    /** The id of the task. Do not read it out to the user. */
    val id: Long,
    /** What the user has done. */
    val title: String,
    /** When it was completed, in the user's local time. */
    val completedAt: LocalDateTime?,
    /** When the task opens again. Null if it does not repeat by itself. */
    val opensAgainAt: LocalDateTime?,
)

/** Everything about one task. */
@AppFunctionSerializable(isDescribedByKDoc = true)
data class TaskDetails(
    /** The task with its deadline, streak and open subtasks. */
    val task: TodoTask,
    /** When it was completed, in the user's local time. Null if the task is open. */
    val completedAt: LocalDateTime?,
    /** When a completed task opens again. Null if the task is open or does not repeat by itself. */
    val opensAgainAt: LocalDateTime?,
    /** The titles of the steps that are done. */
    val completedSubtasks: List<String>,
    /** How many streak freezes the user has. Each one saves one streak automatically when it would be lost. */
    val streakFreezes: Int,
)

/** An action that was undone. */
@AppFunctionSerializable(isDescribedByKDoc = true)
data class UndoneAction(
    /** What had been done to the task: "completed", "created" or "changed". */
    val action: String,
    /** The title of the task or subtask. */
    val title: String,
)

/** A task the user could work on next. */
@AppFunctionSerializable(isDescribedByKDoc = true)
data class TaskSuggestion(
    /** The suggested task. */
    val task: TodoTask,
    /** Why it is suggested, for example "Deadline urgency". Can be empty. */
    val reasons: List<String>,
)

/** A task or subtask that was completed. */
@AppFunctionSerializable(isDescribedByKDoc = true)
data class CompletedTask(
    /** The title of the completed task or subtask. */
    val title: String,
    /** The coins earned. */
    val coins: Int,
    /** The gems earned. */
    val gems: Int,
    /** The experience points earned. */
    val xp: Int,
    /** True if this was the last open subtask, so that its task is completed as well. */
    val parentCompleted: Boolean,
)
