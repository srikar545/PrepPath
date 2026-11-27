package com.preppath.preppath.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;

/**
 * One question-answer pair inside a TestSession.
 * chosenOption is nullable – a null value means the student skipped the question.
 * correct is set by the service when the session is submitted.
 */
@Entity
public class Attempt {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // The session this attempt belongs to.
    @ManyToOne(optional = false)
    @JoinColumn(name = "session_id")
    private TestSession session;

    // The question that was presented to the student.
    @ManyToOne(optional = false)
    @JoinColumn(name = "question_id")
    private Question question;

    // The option the student chose (A/B/C/D), or null if skipped.
    @Column(length = 1)
    private String chosenOption;

    // Whether the student got it right; null until the session is submitted.
    private Boolean correct;

    public Attempt() {
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public TestSession getSession() { return session; }
    public void setSession(TestSession session) { this.session = session; }

    public Question getQuestion() { return question; }
    public void setQuestion(Question question) { this.question = question; }

    public String getChosenOption() { return chosenOption; }
    public void setChosenOption(String chosenOption) { this.chosenOption = chosenOption; }

    public Boolean getCorrect() { return correct; }
    public void setCorrect(Boolean correct) { this.correct = correct; }
}
