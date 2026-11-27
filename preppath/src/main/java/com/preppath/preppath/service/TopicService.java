
package com.preppath.preppath.service;

import com.preppath.preppath.entity.Topic;
import com.preppath.preppath.exception.TopicInUseException;
import com.preppath.preppath.repository.QuestionRepository;
import com.preppath.preppath.repository.TopicRepository;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class TopicService {

    private final TopicRepository topicRepository;
    private final QuestionRepository questionRepository;

    public TopicService(TopicRepository topicRepository,
                        QuestionRepository questionRepository) {
        this.topicRepository = topicRepository;
        this.questionRepository = questionRepository;
    }

    public Topic createTopic(Topic topic) {
        topic.setId(null);
        return topicRepository.save(topic);
    }

    public List<Topic> getAllTopics() {
        return topicRepository.findAll();
    }

    public Optional<Topic> getTopicById(Long id) {
        return topicRepository.findById(id);
    }

    public Topic updateTopic(Long id, Topic updatedTopic) {
        Topic existingTopic = topicRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Topic not found"));

        existingTopic.setName(updatedTopic.getName());
        existingTopic.setDescription(updatedTopic.getDescription());

        return topicRepository.save(existingTopic);
    }

    public void deleteTopic(Long id) {
        Topic existingTopic = topicRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Topic not found"));

        long questionCount = questionRepository.countByTopicId(id);
        if (questionCount > 0) {
            throw new TopicInUseException(
                    "Cannot delete \"" + existingTopic.getName() + "\": "
                            + questionCount
                            + " question(s) still reference this topic. "
                            + "Delete those questions first.");
        }

        try {
            topicRepository.deleteById(id);
        } catch (DataIntegrityViolationException ex) {
            throw new TopicInUseException(
                    "Cannot delete this topic because questions still reference it. "
                            + "Delete those questions first.",
                    ex);
        }
    }
}
