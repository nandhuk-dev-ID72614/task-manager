package com.example.taskmanager;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface TaskRepository extends JpaRepository<Task, Long> {

    /** A null filter is ignored. Tasks without a due date come last. */
    @Query("""
            select t from Task t
            where (:search is null or lower(t.title) like lower(concat('%', cast(:search as string), '%')))
              and (:priority is null or t.priority = :priority)
              and (:completed is null or t.completed = :completed)
            order by t.dueDate asc nulls last, t.id asc
            """)
    List<Task> findFiltered(@Param("search") String search,
                            @Param("priority") Priority priority,
                            @Param("completed") Boolean completed);
}
